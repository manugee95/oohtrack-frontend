import type { Metadata } from "next";
import { Catamaran } from "next/font/google";
import "../globals.css";
import RootProvider from "@/components/shared/providers/RootProvider";
import Alert from "@/components/shared/Alert";

const catamaran = Catamaran({
	subsets: ["latin"],
	weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
	variable: "--font-catamaran",
});

export const metadata: Metadata = {
	title: "iTrak",
	description: "iTrak Billboard Tracking",
	icons: { icon: "/itrak-logo.png" },
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body className={` ${catamaran.variable} font-catamaran antialiased`}>
				<RootProvider>
					<Alert />
					{children}
				</RootProvider>
			</body>
		</html>
	);
}
