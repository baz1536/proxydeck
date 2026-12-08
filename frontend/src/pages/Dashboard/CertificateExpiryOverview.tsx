import type { Certificate } from "src/api/backend";
import { T } from "src/locale";

interface Props {
	certificates: Certificate[];
}

const DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * DAY_MS;

function daysRemaining(cert: Certificate, now: number): number {
	return Math.ceil((new Date(cert.expiresOn).getTime() - now) / DAY_MS);
}

function statusColor(msRemaining: number): "red" | "yellow" | "green" {
	if (msRemaining <= 0) {
		return "red";
	}
	if (msRemaining <= THIRTY_DAYS_MS) {
		return "yellow";
	}
	return "green";
}

export default function CertificateExpiryOverview({ certificates }: Props) {
	const now = Date.now();

	const sorted = [...certificates].sort(
		(a, b) => new Date(a.expiresOn).getTime() - new Date(b.expiresOn).getTime(),
	);

	const expired = certificates.filter((c) => new Date(c.expiresOn).getTime() - now <= 0).length;
	const expiringSoon = certificates.filter((c) => {
		const msRemaining = new Date(c.expiresOn).getTime() - now;
		return msRemaining > 0 && msRemaining <= THIRTY_DAYS_MS;
	}).length;

	return (
		<div className="card">
			<div className="card-header">
				<h3 className="card-title">
					<T id="dashboard.cert-overview" />
				</h3>
				{certificates.length > 0 && (expired > 0 || expiringSoon > 0) && (
					<div className="ms-auto d-flex gap-2">
						{expired > 0 && (
							<span className="badge bg-red-lt">
								{expired} <T id="dashboard.cert-expired" />
							</span>
						)}
						{expiringSoon > 0 && (
							<span className="badge bg-yellow-lt">
								{expiringSoon} <T id="dashboard.cert-expiring-soon" />
							</span>
						)}
					</div>
				)}
			</div>
			<div className="card-body">
				{sorted.length === 0 ? (
					<div className="text-muted">
						<T id="dashboard.no-data" />
					</div>
				) : (
					<div className="d-flex flex-column gap-2">
						{sorted.map((cert) => {
							const remaining = daysRemaining(cert, now);
							const color = statusColor(remaining * DAY_MS);
							return (
								<div key={cert.id} className="d-flex align-items-center">
									<span className={`badge bg-${color} me-2`}>&nbsp;</span>
									<div className="text-truncate me-2 flex-fill" title={cert.domainNames.join(", ")}>
										{cert.niceName || cert.domainNames[0]}
									</div>
									<div className={`text-${color} text-nowrap`} style={{ minWidth: "6rem", textAlign: "right" }}>
										{remaining <= 0
											? `expired ${Math.abs(remaining)}d ago`
											: `${remaining}d remaining`}
									</div>
								</div>
							);
						})}
					</div>
				)}
			</div>
		</div>
	);
}
