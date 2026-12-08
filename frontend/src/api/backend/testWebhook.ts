import * as api from "./base";

export interface TestWebhookPayload {
	url: string;
	headerKey?: string;
	headerValue?: string;
	instanceName?: string;
}

export async function testWebhook(data: TestWebhookPayload): Promise<{ success: boolean }> {
	return await api.post({
		url: "/settings/certificate-webhook/test",
		data,
	});
}
