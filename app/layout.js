import "./globals.css";
export const metadata={title:"IdentityShift",description:"Become who you practice being."};
export const viewport={width:"device-width",initialScale:1,viewportFit:"cover"};
export default function RootLayout({children}){
  return(<html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Figtree:wght@400;500;600&display=swap"/></head><body>{children}</body></html>);
}
