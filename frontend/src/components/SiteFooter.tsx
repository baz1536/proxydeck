import { useCheckVersion, useHealth } from "src/hooks";
import { T } from "src/locale";

const FORK_REPO = "https://github.com/baz1536/proxydeck";
const UPSTREAM_REPO = "https://github.com/NginxProxyManager/nginx-proxy-manager";

// Fork release tags have no leading "v" (e.g. "2.17.1+fork.2") and "+" must be encoded in a URL path
const releaseUrl = (version: string) => `${FORK_REPO}/releases/tag/${encodeURIComponent(version.replace(/^v/i, ""))}`;

export function SiteFooter() {
	const health = useHealth();
	const { data: versionData } = useCheckVersion();

	const getVersion = () => {
		if (!health.data) {
			return "";
		}
		const v = health.data.version;
		const core = `v${v.major}.${v.minor}.${v.revision}`;
		return v.build ? `${core}+${v.build}` : core;
	};

	return (
		<footer className="footer d-print-none py-3">
			<div className="container-xl">
				<div className="row text-center align-items-center flex-row-reverse">
					<div className="col-lg-auto ms-lg-auto">
						<ul className="list-inline list-inline-dots mb-0">
							<li className="list-inline-item">
								<a href={FORK_REPO} target="_blank" className="link-secondary" rel="noopener">
									<T id="footer.source" />
								</a>
							</li>
						</ul>
					</div>
					<div className="col-12 col-lg-auto mt-3 mt-lg-0">
						<ul className="list-inline list-inline-dots mb-0">
							<li className="list-inline-item">
								© 2026{" "}
								<a href={FORK_REPO} rel="noreferrer" target="_blank" className="link-secondary">
									baz1536
								</a>
							</li>
							<li className="list-inline-item">
								<a href={UPSTREAM_REPO} rel="noreferrer" target="_blank" className="link-secondary">
									<T id="footer.fork-of" data={{ upstream: "Nginx Proxy Manager" }} />
								</a>{" "}
								©{" "}
								<a href="https://jc21.com" rel="noreferrer" target="_blank" className="link-secondary">
									jc21.com
								</a>
							</li>
							<li className="list-inline-item">
								Theme by{" "}
								<a href="https://tabler.io" rel="noreferrer" target="_blank" className="link-secondary">
									Tabler
								</a>
							</li>
							<li className="list-inline-item">
								<a
									href={releaseUrl(getVersion())}
									className="link-secondary"
									target="_blank"
									rel="noopener"
								>
									{" "}
									{getVersion()}{" "}
								</a>
							</li>
							{versionData?.updateAvailable && versionData?.latest && (
								<li className="list-inline-item">
									<a
										href={releaseUrl(versionData.latest)}
										className="link-warning fw-bold"
										target="_blank"
										rel="noopener"
										title={`New version ${versionData.latest} is available`}
									>
										<T id="update-available" data={{ latestVersion: versionData.latest }} />
									</a>
								</li>
							)}
						</ul>
					</div>
				</div>
			</div>
		</footer>
	);
}
