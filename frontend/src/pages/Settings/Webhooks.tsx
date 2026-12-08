import { Field, Form, Formik } from "formik";
import { type ReactNode, useState } from "react";
import { Alert } from "react-bootstrap";
import { testWebhook } from "src/api/backend";
import { Button, Loading } from "src/components";
import { useSetSetting, useSetting } from "src/hooks";
import { T } from "src/locale";
import { showObjectSuccess } from "src/notifications";

const EVENT_OPTIONS = [
	{ id: "certificate.issued", label: "Certificate Issued" },
	{ id: "certificate.renewed", label: "Certificate Renewed" },
	{ id: "certificate.failed", label: "Certificate Failed" },
];

export default function Webhooks() {
	const { data, isLoading, error } = useSetting("certificate-webhook");
	const { mutate: setSetting } = useSetSetting();
	const [errorMsg, setErrorMsg] = useState<ReactNode | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isTesting, setIsTesting] = useState(false);
	const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

	const onSubmit = async (values: any, { setSubmitting }: any) => {
		if (isSubmitting) return;
		setIsSubmitting(true);
		setErrorMsg(null);

		const payload = {
			id: "certificate-webhook",
			value: values.url,
			meta: {
				headerKey: values.headerKey,
				headerValue: values.headerValue,
				events: values.events,
				instanceName: values.instanceName,
			},
		};

		setSetting(payload, {
			onError: (err: any) => setErrorMsg(<T id={err.message} />),
			onSuccess: () => {
				showObjectSuccess("setting", "saved");
			},
			onSettled: () => {
				setIsSubmitting(false);
				setSubmitting(false);
			},
		});
	};

	const onTest = async (values: any) => {
		if (isTesting || !values.url) return;
		setIsTesting(true);
		setTestResult(null);
		try {
			await testWebhook({
				url: values.url,
				headerKey: values.headerKey,
				headerValue: values.headerValue,
				instanceName: values.instanceName,
			});
			setTestResult({ success: true, message: "Test webhook sent successfully" });
		} catch (err: any) {
			setTestResult({ success: false, message: err.message });
		} finally {
			setIsTesting(false);
		}
	};

	if (!isLoading && error) {
		return (
			<div className="card-body">
				<div className="mb-3">
					<Alert variant="danger" show>
						{error.message}
					</Alert>
				</div>
			</div>
		);
	}

	if (isLoading) {
		return (
			<div className="card-body">
				<div className="mb-3">
					<Loading noLogo />
				</div>
			</div>
		);
	}

	return (
		<Formik
			initialValues={
				{
					url: data?.value || "",
					headerKey: data?.meta?.headerKey || "",
					headerValue: data?.meta?.headerValue || "",
					events: data?.meta?.events || EVENT_OPTIONS.map((e) => e.id),
					instanceName: data?.meta?.instanceName || "",
				} as any
			}
			onSubmit={onSubmit}
		>
			{({ values, setFieldValue }: any) => (
				<Form>
					<div className="card-body">
						<Alert variant="danger" show={!!errorMsg} onClose={() => setErrorMsg(null)} dismissible>
							{errorMsg}
						</Alert>
						{testResult && (
							<Alert
								variant={testResult.success ? "success" : "danger"}
								show
								onClose={() => setTestResult(null)}
								dismissible
							>
								{testResult.message}
							</Alert>
						)}
						<Field name="instanceName">
							{({ field }: any) => (
								<div className="mb-3">
									<label className="form-label" htmlFor="webhook-instance-name">
										<T id="settings.webhooks.instance-name" />
									</label>
									<input
										id="webhook-instance-name"
										type="text"
										placeholder="e.g. macmini, buddy"
										autoComplete="off"
										className="form-control"
										{...field}
									/>
									<small className="form-hint">
										<T id="settings.webhooks.instance-name.description" />
									</small>
								</div>
							)}
						</Field>
						<Field name="url">
							{({ field }: any) => (
								<div className="mb-3">
									<label className="form-label" htmlFor="webhook-url">
										<T id="settings.webhooks.url" />
									</label>
									<input
										id="webhook-url"
										type="text"
										placeholder="https://"
										autoComplete="off"
										className="form-control"
										{...field}
									/>
									<small className="form-hint">
										<T id="settings.webhooks.url.description" />
									</small>
								</div>
							)}
						</Field>
						<Field name="headerKey">
							{({ field }: any) => (
								<div className="mb-3">
									<label className="form-label" htmlFor="webhook-header-key">
										<T id="settings.webhooks.header-key" />
									</label>
									<input
										id="webhook-header-key"
										type="text"
										placeholder="Authorization"
										autoComplete="off"
										className="form-control"
										{...field}
									/>
									<small className="form-hint">
										<T id="settings.webhooks.header-key.description" />
									</small>
								</div>
							)}
						</Field>
						<Field name="headerValue">
							{({ field }: any) => (
								<div className="mb-3">
									<label className="form-label" htmlFor="webhook-header-value">
										<T id="settings.webhooks.header-value" />
									</label>
									<div className="input-group">
										<input
											id="webhook-header-value"
											type="password"
											placeholder="Bearer ..."
											autoComplete="off"
											className="form-control"
											{...field}
										/>
										<Button
											type="button"
											actionType="secondary"
											isLoading={isTesting}
											disabled={isTesting || !values.url}
											onClick={() => onTest(values)}
										>
											<T id="settings.webhooks.test" />
										</Button>
									</div>
								</div>
							)}
						</Field>
						<div className="mb-3">
							<div className="form-label">
								<T id="settings.webhooks.events" />
							</div>
							{EVENT_OPTIONS.map((event) => (
								<label className="form-check" key={event.id}>
									<input
										type="checkbox"
										className="form-check-input"
										checked={values.events.includes(event.id)}
										onChange={(e) => {
											const next = e.target.checked
												? [...values.events, event.id]
												: values.events.filter((id: string) => id !== event.id);
											setFieldValue("events", next);
										}}
									/>
									<span className="form-check-label">{event.label}</span>
								</label>
							))}
						</div>
					</div>
					<div className="card-footer bg-transparent mt-auto">
						<div className="btn-list justify-content-end">
							<Button
								type="submit"
								actionType="primary"
								className="ms-auto bg-teal"
								data-bs-dismiss="modal"
								isLoading={isSubmitting}
								disabled={isSubmitting}
							>
								<T id="save" />
							</Button>
						</div>
					</div>
				</Form>
			)}
		</Formik>
	);
}
