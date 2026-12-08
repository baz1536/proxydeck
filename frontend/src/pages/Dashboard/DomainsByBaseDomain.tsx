import type { ProxyHost } from "src/api/backend";
import { useSetting } from "src/hooks";
import { T } from "src/locale";

const DEFAULT_GROUPING_LEVEL = 2;

function getBaseDomain(domain: string, level: number): string {
	const parts = domain.split(".");
	if (parts.length <= level) {
		return domain;
	}
	return parts.slice(-level).join(".");
}

interface Props {
	hosts: ProxyHost[];
}

export default function DomainsByBaseDomain({ hosts }: Props) {
	const { data: groupingSetting } = useSetting("domain-grouping-level");
	const groupingLevel = Math.max(1, Number(groupingSetting?.value) || DEFAULT_GROUPING_LEVEL);

	const domainCounts = new Map<string, number>();
	let totalDomains = 0;

	for (const host of hosts) {
		for (const domain of host.domainNames) {
			totalDomains += 1;
			const baseDomain = getBaseDomain(domain, groupingLevel);
			domainCounts.set(baseDomain, (domainCounts.get(baseDomain) ?? 0) + 1);
		}
	}

	const sorted = [...domainCounts.entries()].sort((a, b) => b[1] - a[1]);
	const maxCount = sorted.length ? sorted[0][1] : 0;

	return (
		<div className="card">
			<div className="card-header">
				<h3 className="card-title">
					<T id="dashboard.domains-by-base" />
				</h3>
			</div>
			<div className="card-body">
				{sorted.length === 0 ? (
					<div className="text-muted">
						<T id="dashboard.no-data" />
					</div>
				) : (
					<>
						<div className="text-muted mb-3">
							<T id="dashboard.total-domains" data={{ count: totalDomains, groups: sorted.length }} />
						</div>
						<div className="d-flex flex-column gap-2">
							{sorted.map(([baseDomain, count]) => (
								<div key={baseDomain} className="d-flex align-items-center">
									<div
										className="text-truncate me-2"
										style={{ width: "40%", fontSize: "0.85rem" }}
										title={baseDomain}
									>
										{baseDomain}
									</div>
									<div className="flex-fill">
										<div className="progress" style={{ height: "0.75rem" }}>
											<div
												className="progress-bar bg-lime"
												style={{ width: `${maxCount ? (count / maxCount) * 100 : 0}%` }}
											/>
										</div>
									</div>
									<div className="ms-2 text-muted" style={{ width: "2.5rem", textAlign: "right" }}>
										{count}
									</div>
								</div>
							))}
						</div>
					</>
				)}
			</div>
		</div>
	);
}
