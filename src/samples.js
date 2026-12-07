// Practice messages shown as "Try an example". All made up by the build team for the demo.
// Numbers and links are fake. They are NOT part of the frozen test set.
export const SAMPLES = [
  {
    id: 'kyc',
    kind: 'scam',
    title: { en: 'Bank KYC message', hi: 'बैंक KYC मैसेज' },
    text: 'Dear Customer, your SBI account will be BLOCKED today as your KYC has expired. Update your PAN immediately: http://sbi-kyc-verify.xyz/update',
  },
  {
    id: 'otp',
    kind: 'genuine',
    title: { en: 'Bank OTP message', hi: 'बैंक OTP मैसेज' },
    text: '583920 is the OTP for your transaction of Rs 1,250.00 at BIGBASKET on your card ending 7781. Valid for 5 minutes. Do not share this OTP with anyone. - Bank',
  },
  {
    id: 'bijli',
    kind: 'scam',
    title: { en: 'Electricity cut (Hindi)', hi: 'बिजली कटने का मैसेज' },
    text: 'प्रिय ग्राहक, आपका बिजली कनेक्शन आज रात 10 बजे काट दिया जाएगा क्योंकि आपका पिछला बिल अपडेट नहीं हुआ। तुरंत बिजली अधिकारी से संपर्क करें 9812300456',
  },
  {
    id: 'bill',
    kind: 'genuine',
    title: { en: 'Real electricity bill (Hindi)', hi: 'असली बिजली बिल' },
    text: 'प्रिय उपभोक्ता, दिसंबर 2026 का आपका बिजली बिल 1,236 रुपये है। अंतिम तिथि 22-12-2026 है। भुगतान कर दिया हो तो कृपया इस संदेश को अनदेखा करें।',
  },
  {
    id: 'upi',
    kind: 'scam',
    title: { en: 'UPI "refund" (Hinglish)', hi: 'UPI "रिफ़ंड" (हिंग्लिश)' },
    text: 'Aapka 2,000 ka refund pending hai. Maine PhonePe pe request bheji hai, accept karke apna UPI PIN daal dijiye, paise turant aa jayenge.',
  },
  {
    id: 'family',
    kind: 'genuine',
    title: { en: 'Message from family (Hinglish)', hi: 'परिवार का मैसेज' },
    text: 'Nani main kal subah 11 baje aa rahi hoon, aapke liye dawai bhi le aaungi. Station pe mat aana, main auto le lungi.',
  },
  {
    id: 'arrest',
    kind: 'scam',
    title: { en: '"Digital arrest" call', hi: '"डिजिटल अरेस्ट" कॉल' },
    text: 'This is Inspector Sharma from Mumbai Cyber Crime. A money laundering case is registered on your Aadhaar. You are under digital arrest. Stay on the video call and do not tell anyone.',
  },
  {
    id: 'parcel',
    kind: 'scam',
    title: { en: 'Parcel stuck at customs', hi: 'कस्टम में पार्सल अटका' },
    text: 'Aapka international parcel customs mein atka hai. Rs 149 customs fee pay karke release karein warna parcel return ho jayega: bit.ly/parcel-fee',
  },
  {
    id: 'delivery',
    kind: 'genuine',
    title: { en: 'Real delivery update', hi: 'असली डिलीवरी मैसेज' },
    text: 'Your Amazon order of Prestige Pressure Cooker will be delivered today. Share delivery code 7712 only with the delivery agent at your door. Track at amazon.in/orders',
  },
  {
    id: 'job',
    kind: 'scam',
    title: { en: 'Easy part-time job', hi: 'आसान पार्ट-टाइम नौकरी' },
    text: 'Part time job for housewives and retired people! Earn Rs 4,000 daily by liking YouTube videos. Contact our HR on Telegram: t.me/likeandearn_hr',
  },
];
