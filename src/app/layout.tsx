import type { Metadata } from "next";
import { Fredoka, VT323 } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/components/query-provider";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

const fredoka = Fredoka({
	subsets: ["latin"],
	weight: ["400", "600", "700"],
	variable: "--font-body",
});

const vt323 = VT323({
	weight: "400",
	subsets: ["latin"],
	variable: "--font-display",
});

export const metadata: Metadata = {
	title: "Pareidolia Run",
	description: "Jump, collect coins, survive.",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body className={`${fredoka.variable} ${vt323.variable} antialiased bg-background text-foreground font-body`}>
				<QueryProvider>
					<TooltipProvider>
						{children}
						<Toaster />
					</TooltipProvider>
				</QueryProvider>
			</body>
		</html>
	);
}
