# الدليل العربي للمطورين

هذا الملف هو نقطة الدخول إلى دليل الاستخدام العربي التفصيلي لمشروع **KERLION Theme Runtime QA**.

## الدليل الكامل

اقرأ الدليل المنشور على موقع KERLION:

[KERLION Theme Runtime QA: أداة مجانية لفحص وتحليل قوالب بلوجر](https://www.kerlionvip.com/2026/12/kerlion-blogger-theme-analyzer.html)

## ما الذي يغطيه الدليل؟

يشرح المقال طريقة استخدام الأداة وقراءة نتائجها، ويغطي الموضوعات التالية:

- تحليل ملفات Blogger XML محليًا داخل المتصفح.
- فهم نتائج تحليل XML ومؤشرات الأخطاء والتحذيرات والملاحظات.
- مراجعة عناصر `b:widget` و`b:section` وعلاقاتها.
- فحص تعريفات `b:includable` واستدعاءات `b:include`.
- اكتشاف معرّفات HTML المكررة ومراجعة مراجع بيانات Blogger.
- مراجعة مسارات الموارد المحلية.
- فحص الصور التي تفتقد خاصية `alt`، مع توضيح حالة الصور الزخرفية.
- استخدام واجهة العربية والإنجليزية وتصدير التقارير بصيغتي JSON وHTML.
- فهم حدود التحليل الثابت وما يلزم اختباره فعليًا داخل Blogger.
- مراجعة سجل الإصدارات وروابط التنزيل.

## روابط المشروع

- [المستودع على GitHub](https://github.com/kerlion-com/kerlion-theme-runtime-qa)
- [أحدث إصدار مستقر](https://github.com/kerlion-com/kerlion-theme-runtime-qa/releases/latest)
- [جميع الإصدارات](https://github.com/kerlion-com/kerlion-theme-runtime-qa/releases)
- [تنزيل v0.5.0](https://github.com/kerlion-com/kerlion-theme-runtime-qa/releases/download/v0.5.0/kerlion-theme-runtime-qa-v0.5.0.zip)
- [موقع KERLION](https://www.kerlionvip.com)

## نطاق الأداة

KERLION Theme Runtime QA محلل ثابت لقوالب XML يعمل داخل المتصفح. لا يشغّل محرك قوالب Blogger من جهة الخادم، ولا يثبت وحده أن القالب سيعمل بصورة صحيحة على مدونة منشورة. بعض النتائج إشارات للمراجعة اليدوية وليست أخطاء مؤكدة.

## المساهمة والتحديث

المقال المنشور على موقع KERLION هو الدليل التعليمي المرجعي. عند إضافة خصائص جديدة إلى المشروع، راجع الدليل وحدّثه عند الحاجة حتى تظل خطوات الاستخدام والخصائص والقيود متوافقة مع الإصدار الفعلي.
