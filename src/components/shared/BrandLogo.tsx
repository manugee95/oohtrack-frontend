import Image from "next/image";

export default function BrandLogo() {
	return (
		<Image
			src="/itrak-logo.png"
			width={200}
			height={86}
			alt="iTrak Billboard Tracking"
			priority
			className="h-auto w-[200px] rounded-md object-contain"
		/>
	);
}
