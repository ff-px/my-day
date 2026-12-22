// إعدادات مشروع Firebase. هذي قيم عامة وليست أسرار، والحماية في firestore.rules.
export default {
  apiKey: 'AIzaSyDAimtCvLPtOmVU9j1cquezw0HCEeX8LzE',
  authDomain: 'my-day-88883.firebaseapp.com',
  projectId: 'my-day-88883',
  appId: '1:889128384993:web:3b383a9ad05c76e2e7faa0',
  messagingSenderId: '889128384993',
  // السكربت اللي يرسل رمز التحقق على الإيميل (gate.gs)
  gate: 'https://script.google.com/macros/s/AKfycbxX2CQ1m9F3QCZ06a7U--ZGZik_J9X8kiDC3eEUi-5uSOOV0CoYqqUIC0y05hbL1_kf/exec',
  // السكربت اللي يرسل تذكيرات المواعيد للجوال (remind.gs)
  remind: 'https://script.google.com/macros/s/AKfycbzRSvRGsEolMK-C_XSIPq6spgrHimRaLJhrgU1atufz08jeTua-Qa7QArkmVMRTa3g7/exec',
  // محادثة يومي: صفحة خاصة في claude.ai ما تفتح إلا لصاحبها. وزرها يطلع في حساب واحد بس، وهذي بصمة رقمه (SHA-256)
  chat: { url: 'https://claude.ai/artifact/NyfQ1mKbhBjfDuz4KBpSSC', who: '48843171c3eca212af15c5beef8d835ce4454c8e4b9500cb13ed5cba59902ace' }
};
