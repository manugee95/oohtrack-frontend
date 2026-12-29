"use client";
import { useReportStore } from "@/components/shared/providers/ReportsProvider";
import { useSiteStore } from "@/components/shared/providers/SiteProvider";
import Image from "next/image";
import React, { useState } from "react";

export default function CompetitiveSiteReportImages() {
	const { reportBeingViewed } = useReportStore();
	const [selectedImage, setSelectedImage] = useState<{
		reportId: string;
		url: string;
	} | null>(null);
	const reportId = String(reportBeingViewed?.id ?? "");
	const currentImage =
		selectedImage?.reportId === reportId
			? selectedImage.url
			: reportBeingViewed?.images?.[0] ?? "";

	return (
		<div className="flex flex-col gap-y-8 w-full">
			{currentImage && (
				<div className="w-full h-[470px] overflow-hidden rounded-2xl ">
					<Image
						src={""}
						overrideSrc={currentImage}
						width={565}
						height={470}
						alt="Competitive site report photo"
						className="w-full h-full "
						priority={true}
					/>
				</div>
			)}
			<div className="flex items-center gap-8">
				{reportBeingViewed?.images?.map((image, i) => (
					<button
						onClick={() => setSelectedImage({ reportId, url: image })}
						className={` ${
							currentImage === image ? "border-primary border-[2px]" : ""
						} rounded-2xl overflow-hidden`}
						key={i}>
						<Image
							src={""}
							width={565}
							overrideSrc={image}
							height={370}
							alt="Competitive site report photo thumbnail"
							className="w-[90px] h-[60px] object-cover"
							priority={true}
						/>
					</button>
				))}
			</div>
		</div>
	);
}
