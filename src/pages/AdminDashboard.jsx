
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard, Users, Truck, Building2, Scale,
  ShoppingBag, FileCheck2, Bell, RefreshCw, Search,
  Check, XCircle, ChevronLeft, ChevronRight, Plus,
  Pencil, Trash2, Save
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabaseClient.js";
import { fetchPickupsAsync } from "../services/pickupService";
import {
  fetchAdminLoginPreference,
  fetchRecyclerApplications,
  reviewRecyclerApplication,
  saveAdminLoginPreference
} from "../services/recyclerApplicationService";
import { notifyRecyclerReview } from "../services/notificationService.js";

import "../styles/dashboard.css";
import "../styles/admin-dashboard.css";

const PAGE_SIZE = 5;

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "User Management", icon: Users },
  { id: "pickups", label: "Pickup Operations", icon: Truck },
  { id: "approvals", label: "Recycler Approvals", icon: Building2 },
  { id: "marketplace", label: "Marketplace", icon: Scale },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "certificates", label: "Certificates", icon: FileCheck2 },
  { id: "notifications", label: "Notifications", icon: Bell }
];

const date = (value) => {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? "—"
    : parsed.toLocaleDateString("en-IN");
};

const money = (value) => {
  if (value == null || value === "") return "—";
  const amount = Number(value);

  return Number.isFinite(amount)
    ? amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
      })
    : "—";
};

function Pagination({ page, total, onChange }) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  if (total <= PAGE_SIZE) return null;

  const start = (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="admin-pagination">
      <span>Showing {start}–{end} of {total}</span>

      <div>
        <button
          type="button"
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>

        {Array.from({ length: pages }, (_, index) => index + 1)
          .filter(
            (number) =>
              number === 1 ||
              number === pages ||
              Math.abs(number - page) <= 1
          )
          .map((number, index, list) => (
            <React.Fragment key={number}>
              {index > 0 && number - list[index - 1] > 1 && (
                <span>…</span>
              )}

              <button
                type="button"
                className={number === page ? "current" : ""}
                onClick={() => onChange(number)}
                aria-current={number === page ? "page" : undefined}
              >
                {number}
              </button>
            </React.Fragment>
          ))}

        <button
          type="button"
          disabled={page === pages}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

function DataTable({ columns, rows, empty, loading }) {
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.length ? (
            rows
          ) : (
            <tr>
              <td colSpan={columns.length} className="admin-empty">
                {loading
                  ? "Loading records..."
                  : empty || "No records found."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="admin-search">
      <Search size={17} />

      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();

  const [activePage, setActivePage] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState([]);

  const [users, setUsers] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [applications, setApplications] = useState([]);
  const [components, setComponents] = useState([]);
  const [orders, setOrders] = useState([]);
  const [certificates, setCertificates] = useState([]);

  const [counts, setCounts] = useState({
    citizens: 0,
    pickups: 0,
    certificates: 0,
    components: 0
  });

  const [notifications, setNotifications] = useState(true);
  const [savingNotification, setSavingNotification] = useState(false);

  const [componentEditorOpen, setComponentEditorOpen] = useState(false);
  const [editingComponentId, setEditingComponentId] = useState(null);

  const [componentDraft, setComponentDraft] = useState({
    name: "",
    category: "",
    price: "",
    original_price: "",
    condition: "Refurbished - Good",
    quantity: "1",
    tested: true,
    warranty: "",
    seller_name: "EcoLoop Admin",
    seller_type: "Admin Managed",
    image: "/images/ram.svg",
    specs: "{}",
    salvaged_from: "",
    testing_notes: ""
  });

  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("All");
  const [userRegisteredFrom, setUserRegisteredFrom] = useState("");
  const [userRegisteredTo, setUserRegisteredTo] = useState("");
  const [expandedUserId, setExpandedUserId] = useState(null);

  const [pickupSearch, setPickupSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [marketplaceSearch, setMarketplaceSearch] = useState("");
  const [applicationFilter, setApplicationFilter] = useState("All");

  const [pages, setPages] = useState({
    users: 1,
    pickups: 1,
    approvals: 1,
    marketplace: 1,
    orders: 1,
    certificates: 1
  });

  const changePage = (key, page) => {
    setPages((previous) => ({
      ...previous,
      [key]: page
    }));
  };

  const pageRows = (rows, key) => {
    const start = (pages[key] - 1) * PAGE_SIZE;
    return rows.slice(start, start + PAGE_SIZE);
  };

  const loadData = useCallback(async () => {
    if (user?.role !== "Admin") {
      setLoading(false);
      setErrors(["Admin access is required to view this dashboard."]);
      return;
    }

    setLoading(true);
    setErrors([]);

    const results = await Promise.allSettled([
      fetchRecyclerApplications(),

      supabase
        .from("certificates")
        .select(
          "id, pickup_id, item_name, recycler_name, issue_date, status, created_at"
        )
        .order("created_at", { ascending: false }),

      fetchPickupsAsync(),

      supabase
        .from("profiles")
        .select(`
          id,
          full_name,
          email,
          organization,
          role,
          phone,
          requested_role,
          created_at,
          updated_at,
          is_active
        `)
        .order("created_at", { ascending: false }),

      supabase
        .from("components")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("orders")
        .select(
          "id, user_id, tracking_number, total_amount, payment_status, status, created_at"
        )
        .order("created_at", { ascending: false })
    ]);

    const problems = [];

    const read = (index, label, setter) => {
      const result = results[index];

      if (result.status === "rejected") {
        problems.push(
          `${label}: ${result.reason?.message || "Request failed"}`
        );
        setter([]);
        return null;
      }

      if (result.value?.error) {
        problems.push(`${label}: ${result.value.error.message}`);
        setter([]);
        return null;
      }

      const data = result.value?.data ?? result.value;
      setter(Array.isArray(data) ? data : []);

      return result.value;
    };

    read(0, "Recycler applications", setApplications);
    read(1, "Certificates", setCertificates);
    read(2, "Pickups", setPickups);
    read(3, "Users", setUsers);
    read(4, "Marketplace inventory", setComponents);
    read(5, "Orders", setOrders);

    const resolvedUsers =
      results[3].status === "fulfilled" &&
      !results[3].value?.error
        ? results[3].value?.data || []
        : [];

    const resolvedPickups =
      results[2].status === "fulfilled" &&
      Array.isArray(results[2].value)
        ? results[2].value
        : [];

    const resolvedCertificates =
      results[1].status === "fulfilled" &&
      !results[1].value?.error
        ? results[1].value?.data || []
        : [];

    const resolvedComponents =
      results[4].status === "fulfilled" &&
      !results[4].value?.error
        ? results[4].value?.data || []
        : [];

    setCounts({
      citizens: resolvedUsers.filter(
        (item) => item.role === "Customer"
      ).length,
      pickups: resolvedPickups.length,
      certificates: resolvedCertificates.length,
      components: resolvedComponents.length
    });

    setErrors(problems);

    setPages({
      users: 1,
      pickups: 1,
      approvals: 1,
      marketplace: 1,
      orders: 1,
      certificates: 1
    });

    setLoading(false);
  }, [user?.role]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!user?.id || user?.role !== "Admin") return;

    let active = true;

    fetchAdminLoginPreference(user.id)
      .then((value) => {
        if (active) setNotifications(Boolean(value));
      })
      .catch((error) => {
        if (active) {
          setNotice(
            error.message || "Could not load notification preference."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [user?.id, user?.role]);

  const pending = useMemo(
    () => applications.filter((item) => item.status === "Pending"),
    [applications]
  );

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();

    return users.filter((item) => {
      const matchesQuery =
        !query ||
        [
          item.full_name,
          item.email,
          item.organization,
          item.role,
          item.phone,
          item.requested_role,
          item.id
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          );

      const role = String(item.role || "Unknown");

      const matchesRole =
        userRoleFilter === "All" ||
        (
          userRoleFilter === "Other"
            ? !["Customer", "Recycler", "Admin"].includes(role)
            : role === userRoleFilter
        );

      const registered = item.created_at
        ? new Date(item.created_at)
        : null;

      const registeredDay =
        registered && !Number.isNaN(registered.getTime())
          ? `${registered.getFullYear()}-${String(
              registered.getMonth() + 1
            ).padStart(2, "0")}-${String(
              registered.getDate()
            ).padStart(2, "0")}`
          : "";

      const matchesFrom =
        !userRegisteredFrom ||
        (registeredDay && registeredDay >= userRegisteredFrom);

      const matchesTo =
        !userRegisteredTo ||
        (registeredDay && registeredDay <= userRegisteredTo);

      return (
        matchesQuery &&
        matchesRole &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [
    users,
    userSearch,
    userRoleFilter,
    userRegisteredFrom,
    userRegisteredTo
  ]);

  const filteredPickups = useMemo(() => {
    const query = pickupSearch.trim().toLowerCase();

    if (!query) return pickups;

    return pickups.filter((item) =>
      [
        item.id,
        item.fullName,
        item.email,
        item.phone,
        item.itemName,
        item.category,
        item.city,
        item.pincode,
        item.recyclerName,
        item.status
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [pickups, pickupSearch]);

  const filteredComponents = useMemo(() => {
    const query = marketplaceSearch.trim().toLowerCase();

    if (!query) return components;

    return components.filter((item) =>
      [
        item.name,
        item.category,
        item.seller_name,
        item.condition
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [components, marketplaceSearch]);

  const filteredOrders = useMemo(() => {
    const query = orderSearch.trim().toLowerCase();

    if (!query) return orders;

    return orders.filter((item) =>
      [
        item.id,
        item.user_id,
        item.status,
        item.tracking_number,
        item.payment_status
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [orders, orderSearch]);

  const filteredApplications = useMemo(
    () =>
      applications.filter(
        (item) =>
          applicationFilter === "All" ||
          item.status === applicationFilter
      ),
    [applications, applicationFilter]
  );

  const reviewApplication = async (application, approved) => {
    if (!application?.user_id || busyId) return;

    const name = application.profile?.full_name || "this applicant";

    if (
      !window.confirm(
        `Are you sure you want to ${
          approved ? "approve" : "reject"
        } ${name}?`
      )
    ) {
      return;
    }

    setBusyId(application.user_id);
    setNotice("");

    try {
      const result = await reviewRecyclerApplication(
        application.user_id,
        approved
      );

      await loadData();

      setNotice(
        result?.notificationError
          ? `Decision saved, but notification failed: ${result.notificationError}`
          : `Application ${
              approved ? "approved" : "rejected"
            } successfully.`
      );
    } catch (error) {
      setNotice(error.message || "Could not update application.");
    } finally {
      setBusyId(null);
    }
  };

  const resendEmail = async (application) => {
    if (!application?.user_id || busyId) return;

    setBusyId(application.user_id);
    setNotice("");

    try {
      await notifyRecyclerReview(application.user_id);
      setNotice("Application email sent again.");
    } catch (error) {
      setNotice(error.message || "Email could not be sent.");
    } finally {
      setBusyId(null);
    }
  };

  const manageUserAccount = async (target, action, newRole = null) => {
    if (!target?.id || busyId) return;

    if (target.id === user?.id || target.role === "Admin") {
      setNotice("Admin accounts cannot be modified here.");
      return;
    }

    const actionLabel =
      action === "change_role"
        ? `change ${target.full_name || "this user's"} role to ${newRole}`
        : action === "deactivate"
          ? `deactivate ${target.full_name || "this user's"} account`
          : action === "reactivate"
            ? `reactivate ${target.full_name || "this user's"} account`
            : null;

    if (
      !actionLabel ||
      !window.confirm(`Are you sure you want to ${actionLabel}?`)
    ) {
      return;
    }

    setBusyId(target.id);
    setNotice("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "admin-user-management",
        {
          body: {
            action,
            user_id: target.id,
            ...(newRole ? { new_role: newRole } : {})
          }
        }
      );

      if (error) throw error;

      if (data?.error || !data?.success) {
        throw new Error(
          data?.error || "Account operation failed."
        );
      }

      setNotice(data.message || "User account updated successfully.");
      await loadData();
    } catch (error) {
      console.error("User account management error:", error);
      setNotice(error.message || "Could not update user account.");
    } finally {
      setBusyId(null);
    }
  };

  const updateNotifications = async (enabled) => {
    if (!user?.id || savingNotification) return;

    const previous = notifications;

    setNotifications(enabled);
    setSavingNotification(true);

    try {
      await saveAdminLoginPreference(user.id, enabled);
      setNotice("Notification preference saved.");
    } catch (error) {
      setNotifications(previous);
      setNotice(
        error.message || "Could not save notification preference."
      );
    } finally {
      setSavingNotification(false);
    }
  };

  const active = NAV.find((item) => item.id === activePage);
  const ActiveIcon = active?.icon || LayoutDashboard;

  const stats = [
    { label: "Citizen accounts", value: counts.citizens, icon: Users },
    { label: "Total pickups", value: counts.pickups, icon: Truck },
    {
      label: "Certificates issued",
      value: counts.certificates,
      icon: FileCheck2
    },
    {
      label: "Marketplace parts",
      value: counts.components,
      icon: Scale
    }
  ];

  const renderOverview = () => (
    <>
      <div className="admin-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              className="dashboard-card admin-stat-card"
              key={stat.label}
            >
              <div className="admin-stat-label">
                <span>{stat.label}</span>
                <Icon size={21} />
              </div>

              <div className="admin-stat-value">
                {loading
                  ? "—"
                  : stat.value.toLocaleString("en-IN")}
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <h2 className="dashboard-card-title">
            Platform activity
          </h2>
        </div>

        <div className="admin-overview-grid">
          {[
            ["Registered users", users.length, "users"],
            [
              "Pending recycler applications",
              pending.length,
              "approvals"
            ],
            ["Pickup requests", pickups.length, "pickups"],
            ["Marketplace orders", orders.length, "orders"]
          ].map(([label, value, route]) => (
            <button
              type="button"
              className="action-card-btn admin-activity-card"
              key={label}
              onClick={() => setActivePage(route)}
            >
              <span className="action-card-icon">
                <LayoutDashboard size={21} />
              </span>

              <span className="admin-activity-content">
                <span className="action-card-title">
                  {label}
                </span>

                <span className="action-card-desc">
                  {loading ? "Loading..." : `${value} records`}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );

  const renderUsers = () => {
    const roleCounts = users.reduce((totals, item) => {
      const role = item.role || "Unknown";
      totals[role] = (totals[role] || 0) + 1;
      return totals;
    }, {});

    return (
      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <h2 className="dashboard-card-title">
            Platform Users
          </h2>
          <span>
            {filteredUsers.length} of {users.length} accounts
          </span>
        </div>

        <div className="admin-user-role-summary">
          {["Customer", "Recycler", "Admin"].map((role) => (
            <button
              type="button"
              key={role}
              className={`admin-user-summary-chip ${
                userRoleFilter === role ? "active" : ""
              }`}
              onClick={() => {
                setUserRoleFilter(
                  userRoleFilter === role ? "All" : role
                );
                changePage("users", 1);
              }}
            >
              <strong>{roleCounts[role] || 0}</strong>
              <span>{role}s</span>
            </button>
          ))}
        </div>

        <div className="admin-user-filters">
          <SearchBox
            value={userSearch}
            onChange={(value) => {
              setUserSearch(value);
              changePage("users", 1);
            }}
            placeholder="Search name, email, phone, organization or user ID..."
          />

          <label>
            <span>Role</span>
            <select
              value={userRoleFilter}
              onChange={(event) => {
                setUserRoleFilter(event.target.value);
                changePage("users", 1);
              }}
            >
              <option value="All">All roles</option>
              <option value="Customer">Customers</option>
              <option value="Recycler">Recyclers</option>
              <option value="Admin">Admins</option>
              <option value="Other">Other / unknown</option>
            </select>
          </label>

          <label>
            <span>Registered from</span>
            <input
              type="date"
              value={userRegisteredFrom}
              max={userRegisteredTo || undefined}
              onChange={(event) => {
                setUserRegisteredFrom(event.target.value);
                changePage("users", 1);
              }}
            />
          </label>

          <label>
            <span>Registered to</span>
            <input
              type="date"
              value={userRegisteredTo}
              min={userRegisteredFrom || undefined}
              onChange={(event) => {
                setUserRegisteredTo(event.target.value);
                changePage("users", 1);
              }}
            />
          </label>

          <button
            type="button"
            className="admin-user-reset"
            onClick={() => {
              setUserSearch("");
              setUserRoleFilter("All");
              setUserRegisteredFrom("");
              setUserRegisteredTo("");
              setExpandedUserId(null);
              changePage("users", 1);
            }}
          >
            Clear filters
          </button>
        </div>

        <DataTable
          columns={[
            "Name",
            "Email",
            "Organization",
            "Role",
            "Registered",
            "Details"
          ]}
          loading={loading}
          empty="No users match the selected filters."
          rows={pageRows(filteredUsers, "users").map((item) => (
            <React.Fragment key={item.id}>
              <tr>
                <td>{item.full_name || "—"}</td>
                <td>{item.email || "—"}</td>
                <td>{item.organization || "—"}</td>
                <td>
                  <span
                    className={`admin-user-role role-${String(
                      item.role || "unknown"
                    ).toLowerCase()}`}
                  >
                    {item.role || "Unknown"}
                  </span>
                </td>
                <td>{date(item.created_at)}</td>
                <td>
                  <button
                    type="button"
                    className="admin-user-details-button"
                    aria-expanded={expandedUserId === item.id}
                    onClick={() =>
                      setExpandedUserId(
                        expandedUserId === item.id ? null : item.id
                      )
                    }
                  >
                    {expandedUserId === item.id ? "Hide" : "View"}
                  </button>
                </td>
              </tr>

              {expandedUserId === item.id && (
                <tr className="admin-user-detail-row">
                  <td colSpan={6}>
                    <div className="admin-user-detail-grid">
                      <div>
                        <span>User ID</span>
                        <strong>{item.id || "—"}</strong>
                      </div>

                      <div>
                        <span>Phone</span>
                        <strong>{item.phone || "Not provided"}</strong>
                      </div>

                      <div>
                        <span>Requested role</span>
                        <strong>{item.requested_role || "—"}</strong>
                      </div>

                      <div>
                        <span>Last profile update</span>
                        <strong>{date(item.updated_at)}</strong>
                      </div>

                      <div>
                        <span>Organization</span>
                        <strong>
                          {item.organization || "Not provided"}
                        </strong>
                      </div>
                    </div>

                    <div className="admin-user-management">
                      <div className="admin-user-account-status">
                        <strong>Account status</strong>

                        <span
                          className={
                            item.is_active === false
                              ? "inactive"
                              : "active"
                          }
                        >
                          {item.is_active === false
                            ? "Deactivated"
                            : "Active"}
                        </span>
                      </div>

                      {item.role !== "Admin" &&
                      item.id !== user?.id ? (
                        <>
                          <label className="admin-user-role-control">
                            Change role

                            <select
                              value={
                                item.role === "Recycler"
                                  ? "Recycler"
                                  : "Customer"
                              }
                              disabled={busyId !== null}
                              onChange={(event) =>
                                manageUserAccount(
                                  item,
                                  "change_role",
                                  event.target.value
                                )
                              }
                            >
                              <option value="Customer">Customer</option>
                              <option value="Recycler">Recycler</option>
                            </select>
                          </label>

                          <div className="admin-user-account-actions">
                            {item.is_active === false ? (
                              <button
                                type="button"
                                className="admin-user-reactivate"
                                disabled={busyId !== null}
                                onClick={() =>
                                  manageUserAccount(item, "reactivate")
                                }
                              >
                                Reactivate account
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="admin-user-deactivate"
                                disabled={busyId !== null}
                                onClick={() =>
                                  manageUserAccount(item, "deactivate")
                                }
                              >
                                Deactivate account
                              </button>
                            )}
                          </div>
                        </>
                      ) : (
                        <p className="admin-user-safety-note">
                          Admin accounts cannot be modified through this panel.
                        </p>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        />

        <Pagination
          page={pages.users}
          total={filteredUsers.length}
          onChange={(value) => changePage("users", value)}
        />
      </div>
    );
  };

  const renderPickups = () => (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h2 className="dashboard-card-title">
          Pickup Operations
        </h2>
        <span>{filteredPickups.length} requests</span>
      </div>

      <SearchBox
        value={pickupSearch}
        onChange={(value) => {
          setPickupSearch(value);
          changePage("pickups", 1);
        }}
        placeholder="Search pickup, customer, device, location or status..."
      />

      <DataTable
        columns={[
          "Pickup ID",
          "Customer",
          "Device",
          "Location",
          "Date",
          "Recycler",
          "Status"
        ]}
        loading={loading}
        empty="No matching pickup requests found."
        rows={pageRows(filteredPickups, "pickups").map((item) => (
          <tr key={item.id}>
            <td>{item.id || "—"}</td>
            <td>{item.fullName || item.email || "—"}</td>
            <td>{item.itemName || item.category || "—"}</td>
            <td>
              {[item.city, item.pincode].filter(Boolean).join(" - ") || "—"}
            </td>
            <td>{date(item.preferredDate)}</td>
            <td>{item.recyclerName || "Unassigned"}</td>
            <td>
              <span className="admin-status">
                {item.status || "Unknown"}
              </span>
            </td>
          </tr>
        ))}
      />

      <Pagination
        page={pages.pickups}
        total={filteredPickups.length}
        onChange={(value) => changePage("pickups", value)}
      />
    </div>
  );

  const renderApprovals = () => (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h2 className="dashboard-card-title">
          Recycler Applications
        </h2>
        <span>{pending.length} pending</span>
      </div>

      <div className="admin-filter">
        <label htmlFor="application-filter">
          Application status
        </label>

        <select
          id="application-filter"
          value={applicationFilter}
          onChange={(event) => {
            setApplicationFilter(event.target.value);
            changePage("approvals", 1);
          }}
        >
          <option value="All">All applications</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <DataTable
        columns={[
          "Applicant",
          "Email",
          "Facility",
          "Submitted",
          "Status",
          "Actions"
        ]}
        loading={loading}
        empty="No applications match this filter."
        rows={pageRows(filteredApplications, "approvals").map((item) => (
          <tr key={item.user_id}>
            <td>{item.profile?.full_name || "Name unavailable"}</td>
            <td>{item.profile?.email || "—"}</td>
            <td>{item.facility_name || "Not provided"}</td>
            <td>{date(item.submitted_at)}</td>
            <td>
              <span
                className={`admin-status ${String(
                  item.status
                ).toLowerCase()}`}
              >
                {item.status || "Unknown"}
              </span>
            </td>
            <td>
              {item.status === "Pending" ? (
                <div className="admin-actions">
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => reviewApplication(item, true)}
                  >
                    <Check size={14} /> Approve
                  </button>

                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => reviewApplication(item, false)}
                  >
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="admin-resend"
                  disabled={busyId !== null}
                  onClick={() => resendEmail(item)}
                >
                  Resend email
                </button>
              )}
            </td>
          </tr>
        ))}
      />

      <Pagination
        page={pages.approvals}
        total={filteredApplications.length}
        onChange={(value) => changePage("approvals", value)}
      />
    </div>
  );

  const openComponentEditor = (component = null) => {
    if (component) {
      setEditingComponentId(component.id);

      setComponentDraft({
        name: component.name || "",
        category: component.category || "",
        price: String(component.price ?? ""),
        original_price: String(component.original_price ?? ""),
        condition: component.condition || "Refurbished - Good",
        quantity: String(component.quantity ?? 0),
        tested: Boolean(component.tested),
        warranty: component.warranty || "",
        seller_name: component.seller_name || "EcoLoop Admin",
        seller_type: component.seller_type || "Admin Managed",
        image: component.image || "/images/ram.svg",
        specs: JSON.stringify(component.specs || {}, null, 2),
        salvaged_from: component.salvaged_from || "",
        testing_notes: component.testing_notes || ""
      });
    } else {
      setEditingComponentId(null);

      setComponentDraft({
        name: "",
        category: "",
        price: "",
        original_price: "",
        condition: "Refurbished - Good",
        quantity: "1",
        tested: true,
        warranty: "",
        seller_name: "EcoLoop Admin",
        seller_type: "Admin Managed",
        image: "/images/ram.svg",
        specs: "{}",
        salvaged_from: "",
        testing_notes: ""
      });
    }

    setComponentEditorOpen(true);
    setNotice("");
  };

  const saveComponent = async (event) => {
    event.preventDefault();

    if (busyId) return;

    const price = Number(componentDraft.price);

    const originalPrice =
      componentDraft.original_price === ""
        ? null
        : Number(componentDraft.original_price);

    const quantity = Number(componentDraft.quantity);

    if (
      !componentDraft.name.trim() ||
      !componentDraft.category.trim() ||
      !Number.isFinite(price) ||
      price < 0 ||
      (
        originalPrice !== null &&
        (
          !Number.isFinite(originalPrice) ||
          originalPrice < 0
        )
      ) ||
      !Number.isInteger(quantity) ||
      quantity < 0 ||
      !componentDraft.seller_name.trim() ||
      !componentDraft.image.trim()
    ) {
      setNotice(
        "Enter a component name, category, valid non-negative price and whole-number stock."
      );
      return;
    }

    let specs;

    try {
      specs = JSON.parse(componentDraft.specs || "{}");
    } catch {
      setNotice("Specifications must be valid JSON.");
      return;
    }

    if (
      !specs ||
      Array.isArray(specs) ||
      typeof specs !== "object"
    ) {
      setNotice("Specifications must be a JSON object.");
      return;
    }

    setBusyId(editingComponentId || "new-component");

    try {
      const payload = {
        name: componentDraft.name.trim(),
        category: componentDraft.category.trim(),
        price,
        price_in_paise: Math.round(price * 100),
        original_price: originalPrice,
        condition: componentDraft.condition.trim(),
        quantity,
        tested: Boolean(componentDraft.tested),
        warranty: componentDraft.warranty.trim() || null,
        seller_name: componentDraft.seller_name.trim(),
        seller_type: componentDraft.seller_type.trim() || null,
        image: componentDraft.image.trim(),
        specs,
        salvaged_from: componentDraft.salvaged_from.trim() || null,
        testing_notes: componentDraft.testing_notes.trim() || null
      };

      let query;

      if (editingComponentId) {
        query = await supabase
          .from("components")
          .update(payload)
          .eq("id", editingComponentId)
          .select("*")
          .single();
      } else {
        payload.id = `COMP-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)
          .toUpperCase()}`;

        query = await supabase
          .from("components")
          .insert(payload)
          .select("*")
          .single();
      }

      if (query.error) throw query.error;

      setComponentEditorOpen(false);

      setNotice(
        editingComponentId
          ? "Marketplace listing updated."
          : "Marketplace listing created."
      );

      await loadData();
    } catch (error) {
      setNotice(
        error.message || "Could not save marketplace listing."
      );
    } finally {
      setBusyId(null);
    }
  };

  const deleteComponent = async (component) => {
    if (busyId || !component?.id) return;

    if (
      !window.confirm(
        `Delete marketplace listing “${component.name}”? This cannot be undone.`
      )
    ) {
      return;
    }

    setBusyId(component.id);

    try {
      const { error } = await supabase
        .from("components")
        .delete()
        .eq("id", component.id);

      if (error) throw error;

      setNotice("Marketplace listing deleted.");
      await loadData();
    } catch (error) {
      setNotice(
        error.message || "Could not delete marketplace listing."
      );
    } finally {
      setBusyId(null);
    }
  };

  const updateOrder = async (order, field, value) => {
    if (busyId || !order?.id) return;

    const allowed =
      field === "status"
        ? [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
          ]
        : [
            "Pending",
            "Paid",
            "Failed",
            "Refunded",
            "Not Required"
          ];

    if (!allowed.includes(value)) return;

    if (
      field === "payment_status" &&
      value === "Paid" &&
      !window.confirm(
        "Confirm that payment has been independently received and verified before marking this order Paid."
      )
    ) {
      return;
    }

    setBusyId(order.id);

    try {
      const { error } = await supabase
        .from("orders")
        .update({ [field]: value })
        .eq("id", order.id);

      if (error) throw error;

      setOrders((current) =>
        current.map((item) =>
          item.id === order.id
            ? { ...item, [field]: value }
            : item
        )
      );

      setNotice(
        field === "status"
          ? "Order status updated."
          : "Payment status updated."
      );
    } catch (error) {
      setNotice(error.message || "Could not update order.");
    } finally {
      setBusyId(null);
    }
  };

  const renderMarketplace = () => (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h2 className="dashboard-card-title">
          Marketplace Inventory
        </h2>
        <span>{components.length} listings</span>
      </div>

      <div className="admin-toolbar">
        <SearchBox
          value={marketplaceSearch}
          onChange={(value) => {
            setMarketplaceSearch(value);
            changePage("marketplace", 1);
          }}
          placeholder="Search component, category or seller..."
        />

        <button
          type="button"
          className="admin-primary-action"
          onClick={() => openComponentEditor()}
        >
          <Plus size={16} /> Add component
        </button>
      </div>

      <DataTable
        columns={[
          "Component",
          "Category",
          "Seller",
          "Condition",
          "Price",
          "Stock",
          "Actions"
        ]}
        loading={loading}
        empty="No inventory records found."
        rows={pageRows(filteredComponents, "marketplace").map((item) => (
          <tr key={item.id}>
            <td>{item.name || "—"}</td>
            <td>{item.category || "—"}</td>
            <td>{item.seller_name || "—"}</td>
            <td>{item.condition || "—"}</td>
            <td>{money(item.price)}</td>
            <td>{item.quantity ?? "—"}</td>

            <td>
              <div className="admin-actions">
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => openComponentEditor(item)}
                >
                  <Pencil size={13} /> Edit
                </button>

                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => deleteComponent(item)}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </td>
          </tr>
        ))}
      />

      <Pagination
        page={pages.marketplace}
        total={filteredComponents.length}
        onChange={(value) => changePage("marketplace", value)}
      />

      {componentEditorOpen && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !busyId
            ) {
              setComponentEditorOpen(false);
            }
          }}
        >
          <form
            className="admin-editor-modal"
            onSubmit={saveComponent}
          >
            <div className="dashboard-card-header">
              <h3 className="dashboard-card-title">
                {editingComponentId
                  ? "Edit component"
                  : "Add component"}
              </h3>

              <button
                type="button"
                className="admin-icon-button"
                onClick={() => setComponentEditorOpen(false)}
                disabled={Boolean(busyId)}
                aria-label="Close"
              >
                <XCircle size={19} />
              </button>
            </div>

            <div className="admin-form-grid">
              <label>
                Component name
                <input
                  required
                  maxLength={120}
                  value={componentDraft.name}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      name: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Category
                <input
                  required
                  maxLength={60}
                  value={componentDraft.category}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      category: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Price (INR)
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={componentDraft.price}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      price: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Original price (INR)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={componentDraft.original_price}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      original_price: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Condition
                <input
                  required
                  maxLength={80}
                  value={componentDraft.condition}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      condition: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Stock quantity
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={componentDraft.quantity}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      quantity: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Seller name
                <input
                  required
                  maxLength={120}
                  value={componentDraft.seller_name}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      seller_name: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Seller type
                <input
                  maxLength={120}
                  value={componentDraft.seller_type}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      seller_type: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Warranty
                <input
                  maxLength={120}
                  value={componentDraft.warranty}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      warranty: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Image path
                <input
                  required
                  maxLength={500}
                  value={componentDraft.image}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      image: event.target.value
                    })
                  }
                />
              </label>

              <label className="admin-checkbox-field">
                <input
                  type="checkbox"
                  checked={componentDraft.tested}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      tested: event.target.checked
                    })
                  }
                />
                Tested
              </label>

              <label className="admin-full-field">
                Specifications (JSON)
                <textarea
                  rows="4"
                  value={componentDraft.specs}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      specs: event.target.value
                    })
                  }
                />
              </label>

              <label className="admin-full-field">
                Salvaged from
                <input
                  value={componentDraft.salvaged_from}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      salvaged_from: event.target.value
                    })
                  }
                />
              </label>

              <label className="admin-full-field">
                Testing notes
                <textarea
                  rows="3"
                  value={componentDraft.testing_notes}
                  onChange={(event) =>
                    setComponentDraft({
                      ...componentDraft,
                      testing_notes: event.target.value
                    })
                  }
                />
              </label>
            </div>

            <div className="admin-modal-actions">
              <button
                type="button"
                onClick={() => setComponentEditorOpen(false)}
                disabled={Boolean(busyId)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-primary-action"
                disabled={Boolean(busyId)}
              >
                <Save size={15} />
                {busyId ? "Saving..." : "Save listing"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );

  const renderOrders = () => (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h2 className="dashboard-card-title">
          Marketplace Orders
        </h2>
        <span>{filteredOrders.length} orders</span>
      </div>

      <SearchBox
        value={orderSearch}
        onChange={(value) => {
          setOrderSearch(value);
          changePage("orders", 1);
        }}
        placeholder="Search order ID, customer ID or tracking number..."
      />

      <DataTable
        columns={[
          "Order ID",
          "Tracking",
          "Customer ID",
          "Amount",
          "Payment",
          "Date",
          "Order status",
          "Actions"
        ]}
        loading={loading}
        empty="No matching orders found."
        rows={pageRows(filteredOrders, "orders").map((item) => (
          <tr key={item.id}>
            <td>{item.id || "—"}</td>
            <td>{item.tracking_number || "—"}</td>
            <td>{item.user_id || "—"}</td>
            <td>{money(item.total_amount)}</td>
            <td>{item.payment_status || "—"}</td>
            <td>{date(item.created_at)}</td>

            <td>
              <select
                aria-label={`Order status for ${item.id}`}
                value={item.status || "Pending"}
                disabled={busyId === item.id}
                onChange={(event) =>
                  updateOrder(item, "status", event.target.value)
                }
              >
                <option>Pending</option>
                <option>Processing</option>
                <option>Shipped</option>
                <option>Delivered</option>
                <option>Cancelled</option>
              </select>
            </td>

            <td>
              <select
                aria-label={`Payment status for ${item.id}`}
                value={item.payment_status || "Pending"}
                disabled={busyId === item.id}
                onChange={(event) =>
                  updateOrder(
                    item,
                    "payment_status",
                    event.target.value
                  )
                }
              >
                <option>Pending</option>
                <option>Paid</option>
                <option>Failed</option>
                <option>Refunded</option>
                <option>Not Required</option>
              </select>
            </td>
          </tr>
        ))}
      />

      <Pagination
        page={pages.orders}
        total={filteredOrders.length}
        onChange={(value) => changePage("orders", value)}
      />
    </div>
  );

  const renderCertificates = () => (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h2 className="dashboard-card-title">
          Certificate Ledger
        </h2>

        <Link to="/certificates">
          Open certificate portal
        </Link>
      </div>

      <DataTable
        columns={[
          "Certificate ID",
          "Pickup Reference",
          "Device",
          "Recycler",
          "Issue Date",
          "Status"
        ]}
        loading={loading}
        empty="No certificates found."
        rows={pageRows(certificates, "certificates").map((item) => (
          <tr key={item.id}>
            <td>
              <Link to={`/certificates/${item.id}`}>
                {item.id || "—"}
              </Link>
            </td>
            <td>{item.pickup_id || "—"}</td>
            <td>{item.item_name || "—"}</td>
            <td>{item.recycler_name || "—"}</td>
            <td>{date(item.issue_date)}</td>
            <td>{item.status || "—"}</td>
          </tr>
        ))}
      />

      <Pagination
        page={pages.certificates}
        total={certificates.length}
        onChange={(value) => changePage("certificates", value)}
      />
    </div>
  );

  const renderNotifications = () => (
    <div className="dashboard-card">
      <div className="dashboard-card-header">
        <h2 className="dashboard-card-title">
          Notification Settings
        </h2>
      </div>

      <div className="admin-notification-row">
        <div>
          <strong>Admin login email notifications</strong>
          <p>Receive an email alert when users sign in.</p>
        </div>

        <label>
          <input
            type="checkbox"
            checked={notifications}
            disabled={savingNotification}
            onChange={(event) =>
              updateNotifications(event.target.checked)
            }
          />

          {savingNotification
            ? "Saving..."
            : notifications
              ? "Enabled"
              : "Disabled"}
        </label>
      </div>
    </div>
  );

  const pageContent = {
    overview: renderOverview,
    users: renderUsers,
    pickups: renderPickups,
    approvals: renderApprovals,
    marketplace: renderMarketplace,
    orders: renderOrders,
    certificates: renderCertificates,
    notifications: renderNotifications
  };

  if (user?.role !== "Admin") {
    return (
      <div className="container admin-dashboard">
        <div className="dashboard-card">
          <h2>Admin access required</h2>
          <p>
            Your account does not have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container admin-dashboard">
      <div className="dashboard-header-card">
        <div className="dashboard-user-info">
          <div className="dashboard-avatar">
            {(user?.name || "A").charAt(0).toUpperCase()}
          </div>

          <div>
            <div className="dashboard-name">
              Admin Dashboard
            </div>

            <div className="dashboard-sub">
              Welcome, {user?.name || "Administrator"}. Manage EcoLoop operations.
            </div>
          </div>
        </div>

        <button
          type="button"
          className="admin-refresh"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh data"}
        </button>
      </div>

      <div className="admin-page-navigation">
        {NAV.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.id}
              className={`action-card-btn admin-nav-card ${
                activePage === item.id ? "selected" : ""
              }`}
              onClick={() => {
                setActivePage(item.id);
                setNotice("");
              }}
            >
              <span className="action-card-icon">
                <Icon size={20} />
              </span>

              <span className="action-card-title">
                {item.label}
              </span>

              {item.id === "approvals" && pending.length > 0 && (
                <span className="admin-nav-count">
                  {pending.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="admin-message" role="status">
          {notice}

          <button
            type="button"
            onClick={() => setNotice("")}
          >
            Dismiss
          </button>
        </div>
      )}

      {errors.length > 0 && (
        <div className="admin-error" role="alert">
          <strong>
            Some information could not be loaded.
          </strong>

          {errors.map((error, index) => (
            <p key={index}>{error}</p>
          ))}

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
          >
            Retry
          </button>
        </div>
      )}

      {/* Do not wrap the rendered page in another dashboard-card.
          Each page already renders its own card. */}
      <div className="admin-current-page">
        <div className="dashboard-card admin-current-page-header">
          <div className="dashboard-card-header">
            <h2 className="dashboard-card-title">
              <ActiveIcon size={21} />
              {active?.label || "Overview"}
            </h2>

            <span className="admin-page-subtitle">
              EcoLoop Administration
            </span>
          </div>
        </div>

        {pageContent[activePage]?.()}
      </div>
    </div>
  );
}
