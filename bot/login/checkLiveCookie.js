
const axios = require("axios");

module.exports = async function (cookie, userAgent) {
	try {
		if (typeof cookie !== "string" || !cookie.trim()) {
			return false;
		}

		// Required Facebook session cookies
		const cookies = {};

		for (const part of cookie.split(";")) {
			const index = part.indexOf("=");

			if (index === -1) continue;

			const key = part.slice(0, index).trim();
			const value = part.slice(index + 1).trim();

			if (key && value) {
				cookies[key] = value;
			}
		}

		// A Facebook session normally needs these two cookies
		if (!cookies.c_user || !cookies.xs) {
			return false;
		}

		const response = await axios.get(
			"https://mbasic.facebook.com/settings",
			{
				headers: {
					Cookie: cookie,
					"User-Agent": userAgent ||
						"Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
					Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
					"Accept-Language": "en-US,en;q=0.9"
				},
				timeout: 15000,
				maxRedirects: 5,
				validateStatus: status => status >= 200 && status < 400
			}
		);

		const html = typeof response.data === "string"
			? response.data
			: "";

		const finalUrl =
			response.request?.res?.responseUrl || "";

		const lowerHtml = html.toLowerCase();
		const lowerUrl = finalUrl.toLowerCase();

		// Login or checkpoint redirects indicate an unusable session
		if (
			lowerUrl.includes("/login") ||
			lowerUrl.includes("/checkpoint") ||
			lowerHtml.includes("name=\"email\"") ||
			lowerHtml.includes("name=\"pass\"")
		) {
			return false;
		}

		// Confirm that Facebook returned a settings page
		const isFacebookUrl =
			!finalUrl ||
			/^https:\/\/([a-z0-9-]+\.)?facebook\.com\//i.test(finalUrl);

		const isSettingsPage =
			lowerUrl.includes("/settings") ||
			lowerHtml.includes("settings");

		return Boolean(
			response.status === 200 &&
			isFacebookUrl &&
			isSettingsPage
		);
	}
	catch (error) {
		return false;
	}
};
