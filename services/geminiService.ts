
import { GoogleGenAI } from "@google/genai";
import { Employee } from '../types';

// NOTE: In a real app, strict error handling for missing keys is needed.
// This is client-side, so the key must be provided in env.
const apiKey = process.env.API_KEY || ''; 

export const generateMockData = async (count: number = 10): Promise<Employee[]> => {
  if (!apiKey) {
    console.warn("No API Key found. Returning fallback static data.");
    return generateStaticFallbackData(count);
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    Generate a JSON array of ${count} fake employee objects for a cab allocation system.
    Each object must have: id (string), name (string), email (string), phone (string), address (string), shiftTime (string, pick from ["06:00 AM - 03:00 PM", "02:00 PM - 11:00 PM"]), location object with lat (number between 12.90 and 13.05) and lng (number between 77.50 and 77.70). 
    Do not wrap in markdown code blocks. Just raw JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const text = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(text);
    
    // Add missing local fields and default password
    return data.map((e: any) => ({
      ...e,
      id: Math.random().toString(36).substring(2, 9),
      password: '123456', // Default password for mock data
      lastUpdated: new Date().toISOString(),
      assignedCabId: null
    }));
  } catch (error) {
    console.error("Gemini API Error:", error);
    return generateStaticFallbackData(count);
  }
};

const generateStaticFallbackData = (count: number): Employee[] => {
  // Fallback if API fails or no key
  const baseLat = 12.9716;
  const baseLng = 77.5946;
  
  return Array.from({ length: count }).map((_, i) => ({
    id: `mock-${i}`,
    name: `Employee ${i + 1}`,
    email: `emp${i}@example.com`,
    phone: `555-010${i}`,
    address: `Street ${i}, Tech Park Area`,
    shiftTime: i % 2 === 0 ? "06:00 AM - 03:00 PM" : "02:00 PM - 11:00 PM",
    password: '123456',
    location: {
      lat: baseLat + (Math.random() * 0.1 - 0.05),
      lng: baseLng + (Math.random() * 0.1 - 0.05)
    },
    lastUpdated: new Date().toISOString(),
    assignedCabId: null
  }));
};
