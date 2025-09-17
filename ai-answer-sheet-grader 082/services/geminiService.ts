import { GoogleGenAI, Type } from "@google/genai";
import { AnalyzedSheet } from '../types';

/**
 * Converts a File object to a format suitable for the Gemini API.
 * @param file The file to convert.
 * @returns A promise that resolves with the file part for the API request.
 */
const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(file);
    });
    return {
      inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
};

/**
 * Sends the answer sheet image directly to the Gemini API for analysis.
 * Can optionally take a template image to improve layout recognition.
 * 
 * @param apiKey The Google Gemini API key.
 * @param sheetImage The image file of the student's answer sheet.
 * @param templateImage An optional image file of a blank answer sheet for layout reference.
 * @param numQuestions The total number of questions on the test.
 * @param options The possible answer choices (e.g., ['A', 'B', 'C', 'D']).
 * @returns A promise that resolves to the analyzed sheet data.
 */
export const analyzeSheet = async (
  apiKey: string,
  sheetImage: File,
  templateImage: File | null,
  numQuestions: number,
  options: string[],
): Promise<AnalyzedSheet> => {
  if (!apiKey) {
    throw new Error("API key is not configured. Please provide it in the settings.");
  }
  const ai = new GoogleGenAI({ apiKey });

  try {
    const imageParts = [];
    let prompt = '';

    const studentSheetPart = await fileToGenerativePart(sheetImage);

    if (templateImage) {
        const templateImagePart = await fileToGenerativePart(templateImage);
        imageParts.push(templateImagePart, studentSheetPart);
        prompt = `
          You are an expert Optical Mark Recognition (OMR) system. You will be given two images. The first is a template of the answer sheet, showing the layout. The second is a student's filled-in answer sheet.
          Your task is to use the template to locate and extract the student's ID and their marked answers from the student's sheet.

          RULES:
          1.  **Analyze Template**: First, examine the first image (the template) to understand the positions of the student ID field and the answer bubbles for each question from 1 to ${numQuestions}.
          2.  **Apply to Student Sheet**: Using the layout information from the template, analyze the second image (the student's sheet).
          3.  **Identify Student ID**: Find the student's ID from the student's sheet. If you cannot find a student ID, return "UNKNOWN".
          4.  **Extract Answers**: For each question from 1 to ${numQuestions}, identify which option (${options.join(', ')}) is filled in on the student's sheet.
          5.  **Handle Blanks**: If a question on the student's sheet is left blank or multiple options are filled, the answer for that question should be null.
          6.  **Output Format**: You MUST return the data in a valid JSON format that adheres to the provided schema. Do not include any text, explanations, or markdown formatting outside of the JSON object.
        `;
    } else {
        imageParts.push(studentSheetPart);
        prompt = `
          You are an expert Optical Mark Recognition (OMR) system. Your task is to analyze the provided image of a multiple-choice answer sheet and extract the student's ID and their marked answers.

          RULES:
          1.  **Identify Student ID**: Find the student's ID, which is usually at the top of the sheet. If it's a number, keep it as a string. If you cannot find a student ID, return "UNKNOWN".
          2.  **Extract Answers**: For each question from 1 to ${numQuestions}, identify which option (${options.join(', ')}) is filled in.
          3.  **Handle Blanks**: If a question is left blank or multiple options are filled, the answer for that question should be null.
          4.  **Output Format**: You MUST return the data in a valid JSON format that adheres to the provided schema. Do not include any text, explanations, or markdown formatting outside of the JSON object.
        `;
    }

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        studentId: {
          type: Type.STRING,
          description: "The student's ID number or name found on the sheet. Return 'UNKNOWN' if not found.",
        },
        answers: {
          type: Type.ARRAY,
          description: `An array of the student's answers for all ${numQuestions} questions.`,
          items: {
            type: Type.STRING,
            nullable: true,
            description: "The selected option (e.g., 'A', 'B', 'C') or null if the question is blank or has multiple marks.",
          },
        },
      },
      required: ["studentId", "answers"],
    };

    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [...imageParts, { text: prompt }] },
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      }
    });
    
    // Clean the AI response before parsing
    let jsonText = result.text;
    jsonText = jsonText.replace(/^```json\s*/, '').replace(/```\s*$/, '');
    jsonText = jsonText.trim();
    
    const parsedResult = JSON.parse(jsonText);

    if (!parsedResult.studentId || !Array.isArray(parsedResult.answers)) {
      console.error("AI response JSON is missing required fields:", parsedResult);
      throw new Error("The AI response was malformed. It may have failed to identify the student ID or answers.");
    }
    
    // Ensure answers array has correct length, pad with null if necessary
    const answers = parsedResult.answers;
    while(answers.length < numQuestions) {
        answers.push(null);
    }

    return {
        studentId: parsedResult.studentId,
        answers: answers.slice(0, numQuestions)
    };

  } catch (error) {
    console.error("Error analyzing sheet with AI:", error);
    if (error instanceof Error) {
      const message = error.message.toLowerCase();
      if (message.includes('api key not valid')) {
          throw new Error('The configured Gemini API Key is not valid. Please update it in the settings.');
      }
      if (message.includes('permission denied')) {
          throw new Error('The configured Gemini API Key does not have permission for this operation.');
      }
       if (message.includes('quota')) {
          throw new Error('You have exceeded your Gemini API quota. Please check your usage limits.');
      }
      // Keep a generic but informative fallback
      throw new Error(`AI analysis failed: ${error.message}`);
    }
    throw new Error("An unknown error occurred during AI analysis.");
  }
};