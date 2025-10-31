# Supabase Full-Stack SaaS Template

A production-ready SaaS template built with Next.js 15, Supabase, and Tailwind CSS. This template provides everything you need to quickly launch your SaaS product, including authentication, user management, file storage, and more.


> **🎉 NEW: Mobile App Now Available!** Check out [README_MOBILE.md](./README_MOBILE.md) for the complete React Native + Expo mobile app that shares the same Supabase backend!
> https://youtube.com/shorts/qcASa0Ywsy4?feature=share


## 🇨🇳 Chinese Documentation Available

[中文文档](./README_ZH.md) | [移动端中文文档](./README_MOBILE_ZH.md)

This repository includes full documentation in Simplified Chinese:
- **README_ZH.md** - Complete Chinese translation of the main documentation
- **README_MOBILE_ZH.md** - Complete Chinese translation of the mobile app documentation

本仓库包含完整的简体中文文档：
- **README_ZH.md** - 主文档的完整中文翻译
- **README_MOBILE_ZH.md** - 移动应用文档的完整中文翻译

## LIVE DEMO

Demo is here - https://basicsass.razikus.com


## Self promo
Hey, don't be a code printer in AI era. Check my book
```
http://razikus.gumroad.com/l/dirtycode - live now!
https://www.amazon.com/dp/B0FNR716CF - live from 01.09
https://books.apple.com/us/book/dirty-code-but-works/id6751538660 - live from 01.09
https://play.google.com/store/books/details?id=5UWBEQAAQBAJ - live from 01.09
```

## Deployment video

Video is here - https://www.youtube.com/watch?v=kzbXavLndmE

## Migration from auth schema

According to this - https://github.com/Razikus/supabase-nextjs-template/issues/4

We are no longer able to modify auth schema. I modified original migrations to rename it to custom schema. If you need to migrate from older version - check supabase/migrations_for_old/20250525183944_auth_removal.sql

## 🚀 Features

- **Authentication**
    - Email/Password authentication
    - Multi-factor authentication (MFA) support
    - OAuth/SSO integration ready
    - Password reset and email verification

- **User Management**
    - User profiles and settings
    - Secure password management
    - Session handling

- **File Management Demo (2FA ready)**
    - Secure file upload and storage
    - File sharing capabilities
    - Drag-and-drop interface
    - Progress tracking

- **Task Management Demo (2FA ready)**
    - CRUD operations example
    - Real-time updates
    - Filtering and sorting
    - Row-level security

- **Security**
    - Row Level Security (RLS) policies
    - Secure file storage policies
    - Protected API routes
    - MFA implementation

- **UI/UX**
    - Modern, responsive design
    - Dark mode support
    - Loading states
    # CSkool Documentation

    This folder contains documentation for the CSkool multi-tenant school management system. It replaces the original template docs and focuses on tenant isolation, RLS, and school administration workflows.

    Key documents:

    - `setup.MD` — project overview, migration strategy and local quickstart
    - `rules.MD` — security-first rules (RLS, secrets, tenant isolation)
    - `profile-creation.MD` — how profiles are created and custom JWT claims
    - `type-generation.MD` — guidance for generating typed DB interfaces from Supabase

    For privacy and legal pages served on the site, see `../nextjs/public/terms/` (privacy-notice.md, terms-of-service.md, refund-policy.md).

    If you need to update legal wording or data retention policies, edit the files in `nextjs/public/terms/` and follow the security review checklist in `rules.MD`.

Basically it's the same template but with Paddle + organisations API keys + multiple organisations + Role Based Access Control

For code GITHUB you can get -50% off

https://razikus.gumroad.com/l/supatemplate/GITHUB

## 📝 License

This project is licensed under the Apache License - see the LICENSE file for details.

## 💪 Support

If you find this template helpful, please consider giving it a star ⭐️

Or buy me a coffee!

- [BuyMeACoffee](https://buymeacoffee.com/razikus)

My socials:

- [Twitter](https://twitter.com/Razikus_)
- [GitHub](https://github.com/Razikus)
- [Website](https://www.razikus.com)


## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [Supabase](https://supabase.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
