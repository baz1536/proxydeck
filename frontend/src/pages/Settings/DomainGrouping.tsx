import { Field, Form, Formik } from "formik";
import { type ReactNode, useState } from "react";
import { Alert } from "react-bootstrap";
import { Button, Loading } from "src/components";
import { useSetSetting, useSetting } from "src/hooks";
import { T } from "src/locale";
import { showObjectSuccess } from "src/notifications";

const DEFAULT_GROUPING_LEVEL = "2";

const LEVEL_OPTIONS = [
	{ id: "1", label: "1 — e.g. localhost" },
	{ id: "2", label: "2 — e.g. example.com" },
	{ id: "3", label: "3 — e.g. sub.example.com" },
];

export default function DomainGrouping() {
	const { data, isLoading, error } = useSetting("domain-grouping-level");
	const { mutate: setSetting } = useSetSetting();
	const [errorMsg, setErrorMsg] = useState<ReactNode | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const onSubmit = async (values: any, { setSubmitting }: any) => {
		if (isSubmitting) return;
		setIsSubmitting(true);
		setErrorMsg(null);

		const payload = {
			id: "domain-grouping-level",
			value: values.value,
			meta: {},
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
					value: data?.value || DEFAULT_GROUPING_LEVEL,
				} as any
			}
			onSubmit={onSubmit}
		>
			{() => (
				<Form>
					<div className="card-body">
						<Alert variant="danger" show={!!errorMsg} onClose={() => setErrorMsg(null)} dismissible>
							{errorMsg}
						</Alert>
						<Field name="value">
							{({ field, form }: any) => (
								<div className="mb-3">
									{/* biome-ignore lint/a11y/noLabelWithoutControl: group label for the radio selectgroup below */}
									<label className="form-label">
										<T id="settings.domain-grouping-level" />
									</label>
									<small className="form-hint">
										<T id="settings.domain-grouping-level.description" />
									</small>
									<div className="form-selectgroup form-selectgroup-boxes d-flex flex-column">
										{LEVEL_OPTIONS.map((option) => (
											<label className="form-selectgroup-item flex-fill" key={option.id}>
												<input
													type="radio"
													name={field.name}
													value={option.id}
													className="form-selectgroup-input"
													checked={field.value === option.id}
													onChange={(e) => form.setFieldValue(field.name, e.target.value)}
												/>
												<div className="form-selectgroup-label d-flex align-items-center p-3">
													<div className="me-3">
														<span className="form-selectgroup-check" />
													</div>
													<div>{option.label}</div>
												</div>
											</label>
										))}
									</div>
								</div>
							)}
						</Field>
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
