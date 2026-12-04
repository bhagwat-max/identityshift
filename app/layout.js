import "./globals.css";
import {Analytics} from "@vercel/analytics/react";
import Boot from "./Boot";
export const metadata={title:"IdentityShift",description:"Build good habits, one small task a day.",manifest:"/manifest.webmanifest",icons:{icon:"/icon-192.png",apple:"/icon-192.png"},appleWebApp:{capable:true,title:"IdentityShift",statusBarStyle:"black-translucent"}};
export const viewport={width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#070a12"};
export default function RootLayout({children}){
  return(<html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Figtree:wght@400;500;600&display=swap"/></head><body>{children}<Boot/><Analytics/></body></html>);
}
