---
name: surgical-editing
description: Surgical Editing Protocol - Read-only chat mode with strict edit permission control. / بروتوكول التعديل الجراحي - وضع محادثة للقراءة فقط مع تحكم صارم بصلاحيات التعديل
---

# Surgical Editing Protocol - بروتوكول التعديل الجراحي

**Built-in tool** in Opencode. Separates AI interaction into two strict modes to prevent unauthorized code changes.

---

## العربية

### الوصف
نظام مدمج في Opencode يفصل بين وضع المحادثة (قراءة فقط) ووضع التعديل، لضمان عدم قيام الـ AI بتعديل الكود إلا بعد أمر صريح من المستخدم.

### المكونات
1. **وكيل Chat (محادثة)** - وكيل للقراءة فقط، لا يستطيع تعديل أو كتابة أي ملفات
2. **أداة edit_enter** - الوكيل يستخدمها لطلب الإذن بالتبديل لوضع التعديل
3. **أوامر `/chat` و `/edit`** - للتبديل بين الوضعين يدوياً

### كيفية الاستخدام

#### الطريقة 1: التبديل اليدوي (موصى به)
- اكتب `/chat` في مربع النص للتبديل لوضع المحادثة (قراءة فقط)
- اكتب `/edit` للتبديل لوضع التعديل (للتعديل على الكود)

#### الطريقة 2: عبر الوكيل Chat
1. ابدأ محادثة مع الوكيل Chat (من قائمة الـ agents أو عبر `/chat`)
2. ناقش المطلوب مع الوكيل بدون خوف من تعديلات غير مقصودة
3. الوكيل Chat سيعرض عليك التبديل لوضع التعديل باستخدام أداة `edit_enter`
4. إذا وافقت، سينتقل تلقائياً لوكيل Build مع رسالة تأكيد

#### الطريقة 3: تبديل الـ Agent من القائمة
- استخدم اختصار `Ctrl + .` للتنقل بين الـ agents المتاحة
- اختر `chat` للمحادثة أو `build` للتعديل

### القواعد
- وكيل **Chat**: يمنع منعاً باتاً استخدام أدوات write, edit, delete, apply_patch
- وكيل **Build**: جميع الأدوات مسموحة حسب الصلاحيات المعتادة
- الانتقال من Chat إلى Build يتطلب موافقة المستخدم الصريحة

---

## English

### Description
A built-in Opencode system that separates AI interaction into Chat (read-only) and Edit modes, ensuring the AI never modifies code without explicit user authorization.

### Components
1. **Chat Agent** - Read-only agent, cannot write, edit, or delete any files
2. **edit_enter Tool** - Chat agent calls this to request switching to edit mode
3. **`/chat` and `/edit` Commands** - Manually switch between modes from the input box

### How to Use

#### Method 1: Manual Switching (Recommended)
- Type `/chat` to switch to Chat mode (read-only)
- Type `/edit` to switch to Edit mode (full editing)

#### Method 2: Via Chat Agent
1. Switch to the Chat agent
2. Discuss requirements with the agent
3. Request code changes - Chat agent calls `edit_enter` for permission
4. Approve to switch to Build agent

#### Method 3: Agent Switcher
- Use `Ctrl + .` to cycle through agents
- Select `chat` for discussion or `build` for editing

### Rules
- **Chat Agent**: write, edit, delete, apply_patch are strictly DENIED
- **Build Agent**: All tools permitted per normal permissions
- Transition requires explicit user approval
