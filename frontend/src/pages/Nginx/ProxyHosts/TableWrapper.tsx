import { IconChevronDown, IconHelp, IconSearch } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Alert from "react-bootstrap/Alert";
import type { ProxyHost } from "src/api/backend";
import { deleteProxyHost, toggleProxyHost } from "src/api/backend";
import { Button, HasPermission, LoadingPage } from "src/components";
import { useProxyHosts, useSetting } from "src/hooks";
import { T } from "src/locale";
import { showDeleteConfirmModal, showHelpModal, showHostLogsModal, showProxyHostModal } from "src/modals";
import { MANAGE, PROXY_HOSTS } from "src/modules/Permissions";
import { showObjectSuccess } from "src/notifications";
import Table from "./Table";

const EXPANDED_GROUPS_STORAGE_KEY = "proxy-hosts-expanded-groups";
const DEFAULT_GROUPING_LEVEL = 2;

function getBaseDomain(domain: string, level: number): string {
	const parts = domain.split(".");
	if (parts.length <= level) {
		return domain;
	}
	return parts.slice(-level).join(".");
}

function groupByBaseDomain(hosts: ProxyHost[], level: number): Map<string, ProxyHost[]> {
	const groups = new Map<string, ProxyHost[]>();
	for (const host of hosts) {
		const primaryDomain = host.domainNames[0] ?? "";
		const baseDomain = getBaseDomain(primaryDomain, level);
		if (!groups.has(baseDomain)) {
			groups.set(baseDomain, []);
		}
		groups.get(baseDomain)?.push(host);
	}
	for (const group of groups.values()) {
		group.sort((a, b) => (a.domainNames[0] ?? "").localeCompare(b.domainNames[0] ?? ""));
	}
	return new Map([...groups.entries()].sort((a, b) => a[0].localeCompare(b[0])));
}

function loadExpandedGroups(): Set<string> {
	try {
		const raw = localStorage.getItem(EXPANDED_GROUPS_STORAGE_KEY);
		return raw ? new Set(JSON.parse(raw)) : new Set();
	} catch {
		return new Set();
	}
}

export default function TableWrapper() {
	const queryClient = useQueryClient();
	const [search, setSearch] = useState("");
	const [expandedGroups, setExpandedGroups] = useState<Set<string>>(loadExpandedGroups);
	const { isFetching, isLoading, isError, error, data } = useProxyHosts(["owner", "access_list", "certificate"]);
	const { data: groupingSetting } = useSetting("domain-grouping-level");
	const groupingLevel = Math.max(1, Number(groupingSetting?.value) || DEFAULT_GROUPING_LEVEL);

	useEffect(() => {
		localStorage.setItem(EXPANDED_GROUPS_STORAGE_KEY, JSON.stringify([...expandedGroups]));
	}, [expandedGroups]);

	if (isLoading) {
		return <LoadingPage />;
	}

	if (isError) {
		return <Alert variant="danger">{error?.message || "Unknown error"}</Alert>;
	}

	const handleDelete = async (id: number) => {
		await deleteProxyHost(id);
		showObjectSuccess("proxy-host", "deleted");
	};

	const handleDisableToggle = async (id: number, enabled: boolean) => {
		await toggleProxyHost(id, enabled);
		queryClient.invalidateQueries({ queryKey: ["proxy-hosts"] });
		queryClient.invalidateQueries({ queryKey: ["proxy-host", id] });
		showObjectSuccess("proxy-host", enabled ? "enabled" : "disabled");
	};

	let filtered = null;
	if (search && data) {
		filtered = data?.filter(
			(item) =>
				item.domainNames.some((domain: string) => domain.toLowerCase().includes(search)) ||
				item.forwardHost.toLowerCase().includes(search) ||
				`${item.forwardPort}`.includes(search),
		);
	} else if (search !== "") {
		// this can happen if someone deletes the last item while searching
		setSearch("");
	}

	const groups = groupByBaseDomain(filtered ?? data ?? [], groupingLevel);
	const isSearching = !!search;

	const toggleGroup = (baseDomain: string) => {
		setExpandedGroups((prev) => {
			const next = new Set(prev);
			if (next.has(baseDomain)) {
				next.delete(baseDomain);
			} else {
				next.add(baseDomain);
			}
			return next;
		});
	};

	return (
		<div className="card mt-4">
			<div className="card-status-top bg-lime" />
			<div className="card-table">
				<div className="card-header">
					<div className="row w-full">
						<div className="col">
							<h2 className="mt-1 mb-0">
								<T id="proxy-hosts" />
							</h2>
						</div>
						<div className="col-md-auto col-sm-12">
							<div className="ms-auto d-flex flex-wrap btn-list">
								{data?.length ? (
									<div className="input-group input-group-flat w-auto">
										<span className="input-group-text input-group-text-sm">
											<IconSearch size={16} />
										</span>
										<input
											id="advanced-table-search"
											type="text"
											className="form-control form-control-sm"
											autoComplete="off"
											onChange={(e: any) => setSearch(e.target.value.toLowerCase().trim())}
										/>
									</div>
								) : null}
								<Button size="sm" onClick={() => showHelpModal("ProxyHosts", "lime")}>
									<IconHelp size={20} />
								</Button>
								<HasPermission section={PROXY_HOSTS} permission={MANAGE} hideError>
									{data?.length ? (
										<Button
											size="sm"
											className="btn-lime"
											onClick={() => showProxyHostModal("new")}
										>
											<T id="object.add" tData={{ object: "proxy-host" }} />
										</Button>
									) : null}
								</HasPermission>
							</div>
						</div>
					</div>
				</div>
				{groups.size === 0 ? (
					<Table
						data={[]}
						isFiltered={isSearching}
						isFetching={isFetching}
						onEdit={(id: number) => showProxyHostModal(id)}
						onDelete={() => {}}
						onDisableToggle={handleDisableToggle}
						onNew={() => showProxyHostModal("new")}
					/>
				) : (
					[...groups.entries()].map(([baseDomain, hosts]) => {
						const isCollapsed = isSearching ? false : !expandedGroups.has(baseDomain);
						const onlineCount = hosts.filter((h) => h.enabled).length;
						return (
							<div className="proxy-host-group border-bottom" key={baseDomain}>
								<button
									type="button"
									className="d-flex align-items-center w-100 border-0 bg-transparent px-3 py-2 text-start"
									onClick={() => toggleGroup(baseDomain)}
								>
									<IconChevronDown
										size={16}
										className="me-2"
										style={{
											transform: isCollapsed ? "rotate(-90deg)" : "rotate(0deg)",
											transition: "transform 0.15s ease",
										}}
									/>
									<span className="fw-bold">{baseDomain}</span>
									<span className="text-muted ms-2">
										({hosts.length} host{hosts.length === 1 ? "" : "s"}, {onlineCount} online)
									</span>
								</button>
								{!isCollapsed && (
									<Table
										data={hosts}
										isFiltered={isSearching}
										isFetching={isFetching}
										onEdit={(id: number) => showProxyHostModal(id)}
										onLogs={(id: number) => showHostLogsModal(id)}
										onDelete={(id: number) => {
											const host = data?.find((h) => h.id === id);
											showDeleteConfirmModal({
												title: <T id="object.delete" tData={{ object: "proxy-host" }} />,
												onConfirm: () => handleDelete(id),
												invalidations: [["proxy-hosts"], ["proxy-host", id]],
												children: (
													<>
														<T
															id="object.delete.content"
															tData={{ object: "proxy-host" }}
														/>
														{host?.domainNames?.length ? (
															<div className="mt-2 fw-bold text-break">
																{host.domainNames.join(", ")}
															</div>
														) : null}
														{host?.forwardHost ? (
															<div className="mt-1 text-muted small">
																({host.forwardScheme}://{host.forwardHost}:
																{host.forwardPort})
															</div>
														) : null}
													</>
												),
											});
										}}
										onDisableToggle={handleDisableToggle}
										onNew={() => showProxyHostModal("new")}
									/>
								)}
							</div>
						);
					})
				)}
			</div>
		</div>
	);
}
