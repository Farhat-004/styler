import "./globals.css";
import { ShopProvider } from "../components/ShopContext";
import Header from "../components/Header";
import Footer from "../components/Footer";

export const metadata = {
    title: "Styler — Considered things for everyday",
    description:
        "Thoughtful clothing, home goods, and accessories for everyday living.",
};
export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>
                <ShopProvider>
                    <Header />
                    <main>{children}</main>
                    <Footer />
                </ShopProvider>
            </body>
        </html>
    );
}
