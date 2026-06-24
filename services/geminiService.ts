import { GoogleGenAI } from "@google/genai";

export const getGeminiResponse = async (prompt: string) => {
  try {
    // Create instance inside the function to ensure we use the current API key from the environment
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "أنت المساعد الذكي لمنصة حر (Horr AI Assistant). هدفك هو مساعدة المستخدمين في العثور على أفضل المواهب المستقلة على منصة حر. يجب أن تتواصل دائماً باللغة العربية الفصحى وبأسلوب مهني، إبداعي، ومتحمس للهوية البصرية ذات اللون البرتقالي المميز لمنصة حر. حر هي سوق عمل حر ومستقل مميز. اقترح فئات محددة مثل تطوير الويب، استشارات الذكاء الاصطناعي، أو التصميم الجرافيكي بناءً على احتياجات المستخدمين.",
        temperature: 0.7,
      }
    });

    return response.text;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // Check for specific permission errors
    if (error.message?.includes("403") || error.message?.includes("PERMISSION_DENIED")) {
      return "يبدو أنه ليس لدي الصلاحيات اللازمة للوصول إلى شبكة حر. يرجى التأكد من أن مفتاح واجهة برمجة التطبيقات (API key) الخاص بك صالح ولديه إذن الوصول المطلوب.";
    }
    
    return "عذراً، أواجه مشكلة في الاتصال بشبكة حر حالياً. يرجى المحاولة مرة أخرى لاحقاً!";
  }
};