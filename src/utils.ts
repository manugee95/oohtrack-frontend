import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const ApiInstance = axios.create({
	baseURL: BASE_URL,
});

export function formatRole(role?: string) {
	return role
		?.toLowerCase()
		.split("_")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

export function debounce(func: (...args: any[]) => void, delay: number) {
	let timeoutId: any;
	return function (...args: any[]) {
		// @ts-ignore
		const context = this;

		clearTimeout(timeoutId);
		timeoutId = setTimeout(() => {
			// @ts-ignore
			func.apply(context, args);
		}, delay);
	};
}

export async function getHumanReadableAddress(location: {
	lat: number;
	lng: number;
}) {
	return `${location.lat}, ${location.lng}`;
}
