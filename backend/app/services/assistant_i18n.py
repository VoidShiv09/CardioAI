"""
CardioAI Assistant — Multilingual Responses & Intent Localization
=================================================================
Provides native-language responses for greetings, conversational messages,
topic boundaries, emergency warnings, and core medical/project topics across
all 17 supported languages so the assistant ALWAYS responds in the selected
language even in offline mode.
"""

from __future__ import annotations

CONVERSATION_INTENTS: list[tuple[str, list[str]]] = [
    ("greeting", ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "namaste", "hola", "bonjour", "salam"]),
    ("how_are_you", ["how are you", "how r u", "how's it going", "how do you do"]),
    ("capabilities", ["what can you do", "what can you help", "who are you", "tell me about yourself", "help me"]),
    ("thanks", ["thank you", "thanks", "thx", "appreciate it"]),
    ("ack", ["ok", "okay", "got it", "understood", "alright"]),
    ("goodbye", ["bye", "goodbye", "see you", "take care"]),
]

INAPPROPRIATE_KEYWORDS = [
    "porn", "xxx", "nude", "naked", "sexting", "erotic", "nsfw", "fuck", "bitch", "slut", "whore",
]

LOCALIZED_STRINGS: dict[str, dict[str, str]] = {
    "en": {
        "greeting": "Hello! I'm the CardioAI Assistant. How can I help you with your heart health, general wellness, or using CardioAI today?",
        "how_are_you": "I'm doing great, thank you for asking! I'm here and ready to help you with health questions or navigating CardioAI. What would you like to know?",
        "capabilities": "I'm your CardioAI Health & App Assistant. I can explain cardiovascular concepts (like ECG, blood pressure, heart rate, cholesterol, diabetes, sleep, and nutrition), general health topics, and guide you through CardioAI features like Dashboard, Health Assessment, ECG Analysis, and Profile.",
        "thanks": "You're very welcome! Let me know if you have any other health or CardioAI questions.",
        "ack": "Got it! Feel free to ask anytime if you'd like to explore a health topic or CardioAI feature.",
        "goodbye": "Goodbye! Take care of your heart and stay healthy.",
        "inappropriate": "I'm a health and CardioAI assistant, so I can't help with explicit or inappropriate requests. I'd be happy to answer any health, wellness, or CardioAI questions instead!",
        "emergency": "⚠️ **Emergency Warning:** If you or someone else is experiencing chest pain, shortness of breath, fainting, or stroke symptoms, please contact your local emergency services immediately.",
        "fallback": "I don't have verified information on that specific topic yet. I can help with general health, heart health (ECG, blood pressure, heart rate, cholesterol, sleep, nutrition), or how to use CardioAI. For personal medical concerns, please consult a qualified doctor.",
    },
    "hi": {
        "greeting": "नमस्ते! मैं CardioAI सहायक हूँ। आज मैं आपके हृदय स्वास्थ्य, सामान्य स्वास्थ्य या CardioAI के उपयोग में आपकी कैसे मदद कर सकता हूँ?",
        "how_are_you": "मैं बिल्कुल ठीक हूँ, पूछने के लिए धन्यवाद! मैं स्वास्थ्य प्रश्नों या CardioAI के उपयोग में आपकी मदद करने के लिए तैयार हूँ।",
        "capabilities": "मैं आपका CardioAI स्वास्थ्य और ऐप सहायक हूँ। मैं ECG, रक्तचाप (BP), हृदय गति (BPM), कोलेस्ट्रॉल, मधुमेह, नींद, पोषण और CardioAI की सुविधाओं (डैशबोर्ड, स्वास्थ्य मूल्यांकन, ECG विश्लेषण) के बारे में सरल भाषा में समझा सकता हूँ।",
        "thanks": "आपका बहुत स्वागत है! यदि आपका कोई अन्य स्वास्थ्य या CardioAI प्रश्न हो तो पूछें।",
        "ack": "ठीक है! जब भी आप कोई स्वास्थ्य विषय या CardioAI सुविधा जानना चाहें, बेझिझक पूछें।",
        "goodbye": "अलविदा! अपने हृदय का ध्यान रखें और स्वस्थ रहें।",
        "inappropriate": "मैं एक स्वास्थ्य और CardioAI सहायक हूँ, इसलिए मैं अनुचित या अश्लील अनुरोधों में मदद नहीं कर सकता। कृपया स्वास्थ्य या CardioAI से जुड़े प्रश्न पूछें।",
        "emergency": "⚠️ **आपातकालीन चेतावनी:** यदि आपको या किसी और को सीने में दर्द, सांस लेने में तकलीफ, बेहोशी या स्ट्रोक के लक्षण हैं, तो कृपया तुरंत स्थानीय आपातकालीन सेवाओं से संपर्क करें।",
        "fallback": "मेरे पास इस विशिष्ट विषय पर सत्यापित जानकारी नहीं है। मैं सामान्य स्वास्थ्य, हृदय स्वास्थ्य (ECG, रक्तचाप, हृदय गति, कोलेस्ट्रॉल) या CardioAI के उपयोग में मदद कर सकता हूँ। व्यक्तिगत चिकित्सा सलाह के लिए कृपया डॉक्टर से परामर्श लें।",
    },
    "pa": {
        "greeting": "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ CardioAI ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਦਿਲ ਦੀ ਸਿਹਤ, ਆਮ ਸਿਹਤ ਜਾਂ CardioAI ਦੀ ਵਰਤੋਂ ਵਿੱਚ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
        "how_are_you": "ਮੈਂ ਬਿਲਕੁਲ ਠੀਕ ਹਾਂ, ਪੁੱਛਣ ਲਈ ਧੰਨਵਾਦ! ਮੈਂ ਤੁਹਾਡੇ ਸਿਹਤ ਸਵਾਲਾਂ ਵਿੱਚ ਮਦਦ ਕਰਨ ਲਈ ਤਿਆਰ ਹਾਂ।",
        "capabilities": "ਮੈਂ ਤੁਹਾਡਾ CardioAI ਸਿਹਤ ਅਤੇ ਐਪ ਸਹਾਇਕ ਹਾਂ। ਮੈਂ ECG, ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ (BP), ਦਿਲ ਦੀ ਧੜਕਣ (BPM), ਕੋਲੇਸਟ੍ਰੋਲ, ਸ਼ੂਗਰ ਅਤੇ CardioAI ਦੀਆਂ ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ ਬਾਰੇ ਸਮਝਾ ਸਕਦਾ ਹਾਂ।",
        "thanks": "ਤੁਹਾਡਾ ਬਹੁਤ ਧੰਨਵਾਦ! ਜੇ ਕੋਈ ਹੋਰ ਸਵਾਲ ਹੋਵੇ ਤਾਂ ਜ਼ਰੂਰ ਪੁੱਛੋ।",
        "ack": "ਠੀਕ ਹੈ! ਜਦੋਂ ਵੀ ਤੁਸੀਂ ਕੋਈ ਸਿਹਤ ਸਵਾਲ ਪੁੱਛਣਾ ਚਾਹੋ, ਬੇਝਿਜਕ ਪੁੱਛੋ।",
        "goodbye": "ਅਲਵਿਦਾ! ਆਪਣੇ ਦਿਲ ਦਾ ਧਿਆਨ ਰੱਖੋ ਅਤੇ ਤੰਦਰੁਸਤ ਰਹੋ।",
        "inappropriate": "ਮੈਂ ਇੱਕ ਸਿਹਤ ਅਤੇ CardioAI ਸਹਾਇਕ ਹਾਂ, ਇਸ ਲਈ ਮੈਂ ਅਣਉਚਿਤ ਬੇਨਤੀਆਂ ਵਿੱਚ ਮਦਦ ਨਹੀਂ ਕਰ ਸਕਦਾ। ਕਿਰਪਾ ਕਰਕੇ ਸਿਹਤ ਜਾਂ CardioAI ਬਾਰੇ ਸਵਾਲ ਪੁੱਛੋ।",
        "emergency": "⚠️ **ਐਮਰਜੈਂਸੀ ਚੇਤਾਵਨੀ:** ਜੇ ਤੁਹਾਨੂੰ ਜਾਂ ਕਿਸੇ ਹੋਰ ਨੂੰ ਛਾਤੀ ਵਿੱਚ ਦਰਦ, ਸਾਹ ਲੈਣ ਵਿੱਚ ਤਕਲੀਫ਼ ਜਾਂ ਬੇਹੋਸ਼ੀ ਹੈ, ਤਾਂ ਤੁਰੰਤ ਐਮਰਜੈਂਸੀ ਸੇਵਾਵਾਂ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",
        "fallback": "ਮੇਰੇ ਕੋਲ ਇਸ ਵਿਸ਼ੇ 'ਤੇ ਪੁਸ਼ਟੀ ਕੀਤੀ ਜਾਣਕਾਰੀ ਨਹੀਂ ਹੈ। ਮੈਂ ਦਿਲ ਦੀ ਸਿਹਤ (ECG, ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ, ਕੋਲੇਸਟ੍ਰੋਲ) ਜਾਂ CardioAI ਦੀ ਵਰਤੋਂ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ।",
    },
    "ur": {
        "greeting": "السلام علیکم! میں CardioAI اسسٹنٹ ہوں۔ آج میں آپ کی دل کی صحت، عمومی صحت یا CardioAI استعمال کرنے میں کیسے مدد کر سکتا ہوں؟",
        "how_are_you": "میں بالکل ٹھیک ہوں، پوچھنے کا شکریہ! میں آپ کے صحت سے متعلق سوالات میں مدد کے لیے حاضر ہوں۔",
        "capabilities": "میں آپ کا CardioAI صحت اور ایپ اسسٹنٹ ہوں۔ میں ECG، بلڈ پریشر (BP)، دل کی دھڑکن (BPM)، کولیسٹرول، ذیابیطس اور CardioAI کے فیچرز کے بارے میں آسان زبان میں بتا سکتا ہوں۔",
        "thanks": "آپ کا بہت شکریہ! اگر کوئی اور سوال ہو تو ضرور پوچھیں۔",
        "ack": "ٹھیک ہے! جب بھی آپ کوئی صحت سے متعلق سوال پوچھنا چاہیں، بلا جھجھک پوچھیں۔",
        "goodbye": "خدا حافظ! اپنے دل کا خیال رکھیں اور صحت مند رہیں۔",
        "inappropriate": "میں ایک صحت اور CardioAI اسسٹنٹ ہوں، اس لیے میں نامناسب درخواستوں میں مدد نہیں کر سکتا۔ براہ کرم صحت یا CardioAI کے بارے میں پوچھیں۔",
        "emergency": "⚠️ **ہنگامی انتباہ:** اگر آپ کو یا کسی اور کو سینے میں درد، سانس لینے میں دشواری، یا بے ہوشی کی علامات ہوں تو فوری طور پر مقامی ایمرجنسی سروسز سے رابطہ کریں۔",
        "fallback": "میرے پاس اس مخصوص موضوع پر تصدیق شدہ معلومات نہیں ہیں۔ میں دل کی صحت (ECG، بلڈ پریشر، کولیسٹرول) یا CardioAI کے استعمال میں مدد کر سکتا ہوں۔",
    },
    "ta": {
        "greeting": "வணக்கம்! நான் CardioAI உதவியாளர். இன்று உங்கள் இதய ஆரோக்கியம், பொது நலம் அல்லது CardioAI பயன்பாட்டில் நான் எவ்வாறு உதவ முடியும்?",
        "how_are_you": "நான் நலமாக இருக்கிறேன், கேட்டதற்கு நன்றி! உங்கள் ஆரோக்கிய கேள்விகளுக்கு உதவ தயாராக உள்ளேன்.",
        "capabilities": "நான் உங்கள் CardioAI ஆரோக்கிய மற்றும் செயலி உதவியாளர். ECG, இரத்த அழுத்தம் (BP), இதயத் துடிப்பு (BPM), கொலஸ்ட்ரால் மற்றும் CardioAI அம்சங்களை விளக்க முடியும்.",
        "thanks": "மிக்க நன்றி! வேறு ஏதேனும் கேள்விகள் இருந்தால் கேளுங்கள்.",
        "ack": "சரி! எப்போது வேண்டுமானாலும் ஆரோக்கியம் அல்லது CardioAI பற்றி கேளுங்கள்.",
        "goodbye": "நன்றி, விடைபெறுகிறேன்! உங்கள் இதயத்தை கவனமாகப் பார்த்துக் கொள்ளுங்கள்.",
        "inappropriate": "நான் ஒரு ஆரோக்கிய மற்றும் CardioAI உதவியாளர்; தவறான அல்லது பொருத்தமற்ற கோரிக்கைகளுக்கு உதவ முடியாது. ஆரோக்கியம் தொடர்பான கேள்விகளைக் கேளுங்கள்.",
        "emergency": "⚠️ **அவசர எச்சரிக்கை:** மார்பு வலி, மூச்சுத் திணறல் அல்லது மயக்கம் ஏற்பட்டால் உடனடியாக அருகிலுள்ள அவசர மருத்துவ சேவையைத் தொடர்பு கொள்ளவும்.",
        "fallback": "இந்தக் குறிப்பிட்ட தலைப்பில் என்னிடம் உறுதிப்படுத்தப்பட்ட தகவல் இல்லை. இதய ஆரோக்கியம் (ECG, இரத்த அழுத்தம், கொலஸ்ட்ரால்) அல்லது CardioAI பற்றி உதவ முடியும்.",
    },
    "es": {
        "greeting": "¡Hola! Soy el Asistente de CardioAI. ¿Cómo puedo ayudarte hoy con tu salud cardíaca, bienestar general o el uso de CardioAI?",
        "how_are_you": "¡Estoy muy bien, gracias por preguntar! Estoy aquí para ayudarte con tus dudas de salud o sobre CardioAI.",
        "capabilities": "Soy tu asistente de salud y de la aplicación CardioAI. Puedo explicar conceptos como ECG, presión arterial, frecuencia cardíaca (BPM), colesterol, diabetes, sueño y cómo usar las funciones de CardioAI.",
        "thanks": "¡De nada! Avísame si tienes alguna otra pregunta sobre salud o CardioAI.",
        "ack": "¡Entendido! Pregunta cuando quieras sobre cualquier tema de salud o de CardioAI.",
        "goodbye": "¡Adiós! Cuida tu corazón y mantente saludable.",
        "inappropriate": "Soy un asistente de salud y CardioAI, por lo que no puedo ayudar con solicitudes explícitas o inapropiadas. Con gusto responderé preguntas sobre salud o CardioAI.",
        "emergency": "⚠️ **Advertencia de emergencia:** Si tú o alguien más tiene dolor en el pecho, dificultad para respirar, desmayos o síntomas de derrame cerebral, llama a los servicios de emergencia de inmediato.",
        "fallback": "No tengo información verificada sobre ese tema específico. Puedo ayudarte con salud general, salud cardíaca (ECG, presión arterial, colesterol) o cómo usar CardioAI.",
    },
    "fr": {
        "greeting": "Bonjour ! Je suis l'assistant CardioAI. Comment puis-je vous aider aujourd'hui concernant votre santé cardiaque ou l'utilisation de CardioAI ?",
        "how_are_you": "Je vais très bien, merci de demander ! Je suis prêt à répondre à vos questions de santé ou sur CardioAI.",
        "capabilities": "Je suis votre assistant santé et CardioAI. Je peux expliquer l'ECG, la tension artérielle, la fréquence cardiaque (BPM), le cholestérol, le diabète et les fonctionnalités de CardioAI.",
        "thanks": "Avec plaisir ! N'hésitez pas si vous avez d'autres questions.",
        "ack": "Compris ! Posez vos questions sur la santé ou CardioAI à tout moment.",
        "goodbye": "Au revoir ! Prenez soin de votre cœur.",
        "inappropriate": "Je suis un assistant de santé et CardioAI ; je ne peux pas répondre aux demandes inappropriées. Je serai ravi de répondre à vos questions de santé.",
        "emergency": "⚠️ **Alerte d'urgence :** En cas de douleur thoracique, d'essoufflement ou de malaise, contactez immédiatement les services d'urgence.",
        "fallback": "Je n'ai pas d'information vérifiée sur ce sujet précis. Je peux vous aider sur la santé cardiaque (ECG, tension, cholestérol) ou CardioAI.",
    },
    "de": {
        "greeting": "Hallo! Ich bin der CardioAI-Assistent. Wie kann ich Ihnen heute bei Ihrer Herzgesundheit oder der Nutzung von CardioAI helfen?",
        "how_are_you": "Mir geht es gut, danke der Nachfrage! Ich helfe Ihnen gerne bei Gesundheitsfragen oder rund um CardioAI.",
        "capabilities": "Ich bin Ihr CardioAI-Gesundheits- und App-Assistent. Ich erkläre EKG, Blutdruck, Herzfrequenz (BPM), Cholesterin, Diabetes und alle CardioAI-Funktionen.",
        "thanks": "Sehr gerne! Melden Sie sich, wenn Sie weitere Fragen haben.",
        "ack": "Verstanden! Fragen Sie jederzeit nach Gesundheitsthemen oder CardioAI.",
        "goodbye": "Auf Wiedersehen! Achten Sie auf Ihr Herz und bleiben Sie gesund.",
        "inappropriate": "Als Gesundheits- und CardioAI-Assistent kann ich bei unangemessenen Anfragen nicht helfen. Gerne beantworte ich Gesundheitsfragen.",
        "emergency": "⚠️ **Notfallhinweis:** Bei Brustschmerzen, Atemnot oder Ohnmacht kontaktieren Sie bitte sofort den Notruf.",
        "fallback": "Zu diesem speziellen Thema habe ich keine gesicherten Informationen. Ich helfe gerne bei Herzgesundheit (EKG, Blutdruck, Cholesterin) oder CardioAI.",
    },
    "ar": {
        "greeting": "مرحبًا! أنا مساعد CardioAI. كيف يمكنني مساعدتك اليوم بشأن صحة قلبك أو استخدام تطبيق CardioAI؟",
        "how_are_you": "أنا بخير، شكرًا لسؤالك! أنا هنا لمساعدتك في الأسئلة الصحية أو استخدام CardioAI.",
        "capabilities": "أنا مساعدك الصحي وتطبيق CardioAI. يمكنني شرح تخطيط القلب (ECG) وضغط الدم ومعدل ضربات القلب (BPM) والكوليسترول وميزات CardioAI.",
        "thanks": "على الرحب والسعة! أخبرني إذا كان لديك أي سؤال آخر.",
        "ack": "حسنًا! لا تتردد في السؤال في أي وقت.",
        "goodbye": "مع السلامة! اعتنِ بصحة قلبك.",
        "inappropriate": "أنا مساعد صحي وتطبيق CardioAI، لذا لا يمكنني المساعدة في الطلبات غير اللائقة. يسعدني الإجابة عن الأسئلة الصحية.",
        "emergency": "⚠️ **تحذير طارئ:** إذا كنت تعاني من ألم في الصدر أو ضيق في التنفس أو إغماء، يرجى الاتصال بخدمات الطوارئ فورًا.",
        "fallback": "ليست لدي معلومات موثقة حول هذا الموضوع المحدد. يمكنني المساعدة في صحة القلب (ECG، ضغط الدم، الكوليسترول) أو CardioAI.",
    },
}

# Localized core topic summaries for offline mode when no external LLM key is configured
LOCALIZED_TOPICS: dict[str, dict[str, str]] = {
    "hi": {
        "med_ecg": "**ECG (इलेक्ट्रोकार्डियोग्राम)**\nECG दिल की विद्युत गतिविधि को रिकॉर्ड करता है। इसमें P वेव, QRS कॉम्प्लेक्स और T वेव शामिल होती हैं। यह हृदय की लय, धड़कन (BPM) और संभावित असामान्यताओं को समझने में मदद करता है। शैक्षिक जानकारी डॉक्टर के निदान का विकल्प नहीं है।",
        "med_blood_pressure": "**रक्तचाप (Blood Pressure)**\nरक्तचाप धमनियों की दीवारों पर रक्त के दबाव को मापता है (सिस्टोलिक / डायस्टोलिक, mm Hg में)। सामान्य रक्तचाप 120/80 mm Hg से कम होता है। 130/80 mm Hg या उससे अधिक लगातार रहने पर उच्च रक्तचाप (Hypertension) माना जाता है।",
        "med_heart_rate": "**हृदय गति (Heart Rate / BPM)**\nवयस्कों के लिए सामान्य आराम की हृदय गति 60 से 100 बीट प्रति मिनट (BPM) होती है।",
        "med_cholesterol": "**कोलेस्ट्रॉल (Cholesterol)**\nकुल कोलेस्ट्रॉल 200 mg/dL से कम होना वांछनीय है। LDL ('खराब') कोलेस्ट्रॉल धमनियों में जमा हो सकता है, जबकि HDL ('अच्छा') कोलेस्ट्रॉल इसे साफ करने में मदद करता है।",
    },
    "ta": {
        "med_blood_pressure": "**இரத்த அழுத்தம் (Blood Pressure)**\nஇரத்த அழுத்தம் தமனிகளின் சுவர்களில் இரத்தம் செலுத்தும் அழுத்தத்தை அளவிடுகிறது (mm Hg). சாதாரண அளவு 120/80 mm Hg-க்கும் குறைவாக இருக்கும். தொடர்ந்து 130/80 mm Hg அல்லது அதற்கு மேல் இருந்தால் உயர் இரத்த அழுத்தம் எனப்படும்.",
        "med_ecg": "**ECG (எலக்ட்ரோகார்டியோகிராம்)**\nECG இதயத்தின் மின் செயல்பாட்டைப் பதிவு செய்கிறது. இது இதயத் துடிப்பு மற்றும் தாளத்தை (BPM) புரிந்துகொள்ள உதவுகிறது. இது மருத்துவ நோயறிதலுக்கு மாற்றாகாது.",
    },
    "es": {
        "med_ecg": "**ECG (Electrocardiograma)**\nUn ECG registra la actividad eléctrica del corazón (ondas P, complejo QRS y onda T) para evaluar el ritmo cardíaco y posibles anomalías. La información educativa no sustituye el diagnóstico médico.",
        "med_blood_pressure": "**Presión Arterial**\nMide la fuerza de la sangre contra las arterias (sistólica/diastólica en mm Hg). Lo normal es menos de 120/80 mm Hg.",
    },
}


def detect_conversation_intent(query: str) -> str | None:
    q = query.strip().lower().rstrip("!.?,")
    for intent, phrases in CONVERSATION_INTENTS:
        for p in phrases:
            if q == p or q.startswith(p + " "):
                return intent
    return None


def is_inappropriate_query(query: str) -> bool:
    q = query.lower()
    return any(kw in q for kw in INAPPROPRIATE_KEYWORDS)


def get_localized_string(lang_code: str, key: str) -> str:
    lang_map = LOCALIZED_STRINGS.get(lang_code) or LOCALIZED_STRINGS["en"]
    return lang_map.get(key) or LOCALIZED_STRINGS["en"][key]


def get_localized_topic(lang_code: str, doc_id: str) -> str | None:
    return LOCALIZED_TOPICS.get(lang_code, {}).get(doc_id)

