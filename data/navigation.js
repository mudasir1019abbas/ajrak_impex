import { Facebook, Instagram, LinkedIn, Mail, TikTok, WhatsApp } from "@/components/Icons";

export const navItems = [
  { label: "Home", to: "/" },
  {
    label: "About Us",
    to: "/about",
    
  },
  {
    label: "Our Services",
    to: "/services",
  },
  { label: "Products", to: "/products" },
  { label: "How We Work", to: "/how-we-work" },
  { 
    label: "Updates",
    to: "/updates",
    // children:[
    //   {label:"Blogs", to:"/blogs"},
    //   {label:"News", to:"/news"},
    // ]

   },
  { label:"Our Team", to: "/team"},
  { label: "Contact Us", to: "/contact" },
];

export const footerSitemap = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/about" },
  { label: "Our Team", to: "/team" },
  { label: "Legal & Compliance", to: "/legal#company-information" },
  { label: "Our Services", to: "/services" },
  { label: "Global Trade", to: "/services/global-trade" },
  { label: "Partner Network", to: "/about#partner-network" },
  { label: "Blogs", to: "/blogs" },
  { label: "News", to: "/news" },
  { label: "Contact Us", to: "/contact" },
];

export const footerSocialLinks = [
  { label: "Email", icon: Mail, href: "mailto:info@ajrakimpex.com" },
  { label: "WhatsApp Channel", icon: WhatsApp, href: "https://whatsapp.com/channel/0029Vb9tRqY05MUdmvrAg10L" },
  { label: "Facebook", icon: Facebook, href: "https://www.facebook.com/ajrakimpex1" },
  { label: "Instagram", icon: Instagram, href: "https://www.instagram.com/ajrakimpex" },
  { label: "TikTok", icon: TikTok, href: "https://www.tiktok.com/@ajrakimpex1" },
  { label: "LinkedIn", icon: LinkedIn, href: "https://www.linkedin.com/in/ajrakimpex" },
];

