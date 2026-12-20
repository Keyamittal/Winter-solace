import { useCallback, useEffect, useState } from "react";
import { ROLE_PATHS } from "../data/roles";
import { AuthContext } from "../hooks/useAuth";
import { api } from "../services/api";

const ACTIVE_ROLE_KEY = "solace_active_role_v3";
const ACTIVE_USER_KEY = "solace_active_user_v3";
const USERS_KEY = "solace_users_v3";
const CONNECTIONS_KEY = "solace_connections_v3";

// Clear legacy local-only profile caches so the app starts fresh with live DynamoDB sync
try {
  localStorage.removeItem("solace_active_role_v2");
  localStorage.removeItem("solace_active_user_v2");
  localStorage.removeItem("solace_users_v2");
  localStorage.removeItem("solace_connections_v2");
} catch {
  // ignore storage errors
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function AuthProvider({ children }) {
  const [allUsers, setAllUsers] = useState(() => loadJson(USERS_KEY, []));
  const [activeUserId, setActiveUserId] = useState(() => {
    try {
      return localStorage.getItem(ACTIVE_USER_KEY) || null;
    } catch {
      return null;
    }
  });
  const [activeRoleKey, setActiveRoleKey] = useState(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_ROLE_KEY);
      return saved && ROLE_PATHS.some((r) => r.key === saved) ? saved : null;
    } catch {
      return null;
    }
  });
  const [connections, setConnections] = useState(() =>
    loadJson(CONNECTIONS_KEY, [])
  );

  const persistUsers = useCallback((next) => {
    setAllUsers(next);
    saveJson(USERS_KEY, next);
  }, []);

  const persistConnections = useCallback((next) => {
    setConnections(next);
    saveJson(CONNECTIONS_KEY, next);
  }, []);

  // Sync profiles, connection requests, and chats from AWS DynamoDB
  const syncFromCloud = useCallback(async () => {
    try {
      const [usersRes, connsRes] = await Promise.all([
        api.getUsers(),
        api.getConnections(),
      ]);

      if (Array.isArray(usersRes?.users)) {
        persistUsers(usersRes.users);
      }
      if (Array.isArray(connsRes?.connections)) {
        persistConnections(connsRes.connections);
      }
    } catch {
      // Keep cached localStorage data when API routes aren't deployed yet or offline
    }
  }, [persistUsers, persistConnections]);

  useEffect(() => {
    syncFromCloud();
    const timer = setInterval(syncFromCloud, 10000);
    return () => clearInterval(timer);
  }, [syncFromCloud]);

  const user = allUsers.find((u) => u.id === activeUserId) || null;
  const effectiveRoleKey = activeRoleKey || user?.role || null;
  const activeRole =
    ROLE_PATHS.find((r) => r.key === effectiveRoleKey) || null;

  const selectRole = (roleKey) => {
    const roleObj = ROLE_PATHS.find((r) => r.key === roleKey);
    if (!roleObj) return null;
    setActiveRoleKey(roleKey);
    try {
      localStorage.setItem(ACTIVE_ROLE_KEY, roleKey);
    } catch {
      // ignore
    }
    return roleObj;
  };

  const clearRole = () => {
    setActiveRoleKey(null);
    try {
      localStorage.removeItem(ACTIVE_ROLE_KEY);
    } catch {
      // ignore
    }
  };

  const createAccount = async ({
    displayName,
    username,
    password,
    age,
    role,
    isElder: preferredElder,
    generalArea,
    language,
    bio,
  }) => {
    const cleanUsername = String(username || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");
    const cleanPassword = String(password || "");
    if (!cleanUsername || cleanUsername.length < 3) {
      throw new Error("Username must be at least 3 characters.");
    }
    if (cleanPassword.length < 4) {
      throw new Error("Password must be at least 4 characters.");
    }

    const numericAge = Number(age);
    const isElder =
      typeof preferredElder === "boolean"
        ? preferredElder
        : role === "elder";
    const chosenRole = isElder
      ? "elder"
      : role && role !== "elder"
        ? role
        : "donor";
    const roleMeta = ROLE_PATHS.find((r) => r.key === chosenRole) || ROLE_PATHS[0];

    const payload = {
      id: makeId("usr"),
      username: cleanUsername,
      password: cleanPassword,
      displayName: (displayName || "").trim(),
      age: Number.isFinite(numericAge) && numericAge > 0 ? numericAge : null,
      isElder,
      generation: isElder ? "elder" : "young",
      role: roleMeta.key,
      roleLabel: roleMeta.roleLabel,
      homePath: roleMeta.homePath,
      generalArea: (generalArea || "North Ward").trim(),
      language: (language || "English").trim(),
      bio: (bio || "").trim(),
      privacySettings: { ...roleMeta.privacySettings },
      createdAt: new Date().toISOString(),
    };

    const res = await api.createUser(payload);
    const createdUser = res?.user;
    if (!createdUser) {
      throw new Error("Could not create your account right now.");
    }

    const nextUsers = [
      createdUser,
      ...allUsers.filter((u) => u.id !== createdUser.id),
    ];
    persistUsers(nextUsers);
    setActiveUserId(createdUser.id);
    setActiveRoleKey(createdUser.role);
    try {
      localStorage.setItem(ACTIVE_USER_KEY, createdUser.id);
      localStorage.setItem(ACTIVE_ROLE_KEY, createdUser.role);
    } catch {
      // ignore
    }

    return createdUser;
  };

  const loginAccount = async ({ username, password }) => {
    const cleanUsername = String(username || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");
    const cleanPassword = String(password || "");
    if (!cleanUsername || !cleanPassword) {
      throw new Error("Please enter both your username and password.");
    }

    const res = await api.loginUser({
      username: cleanUsername,
      password: cleanPassword,
    });
    const loggedIn = res?.user;
    if (!loggedIn) {
      throw new Error("Invalid username or password.");
    }

    const nextUsers = [
      loggedIn,
      ...allUsers.filter((u) => u.id !== loggedIn.id),
    ];
    persistUsers(nextUsers);
    setActiveUserId(loggedIn.id);
    setActiveRoleKey(loggedIn.role);
    try {
      localStorage.setItem(ACTIVE_USER_KEY, loggedIn.id);
      localStorage.setItem(ACTIVE_ROLE_KEY, loggedIn.role);
    } catch {
      // ignore
    }
    return loggedIn;
  };

  const switchUser = (userId) => {
    const found = allUsers.find((u) => u.id === userId);
    if (!found) return null;
    setActiveUserId(found.id);
    setActiveRoleKey(found.role);
    try {
      localStorage.setItem(ACTIVE_USER_KEY, found.id);
      localStorage.setItem(ACTIVE_ROLE_KEY, found.role);
    } catch {
      // ignore
    }
    return found;
  };

  const signInAs = (account) => {
    if (!account) return;
    if (account.id && allUsers.some((u) => u.id === account.id)) {
      switchUser(account.id);
      return;
    }
    createAccount(account);
  };

  const updateActiveProfile = (patch) => {
    if (!user) return;
    const nextAge =
      patch.age !== undefined
        ? patch.age === null || patch.age === ""
          ? null
          : Number(patch.age)
        : user.age;
    const isElder =
      typeof patch.isElder === "boolean" ? patch.isElder : user.isElder;
    const updatedUser = {
      ...user,
      ...patch,
      age: Number.isFinite(nextAge) && nextAge > 0 ? nextAge : null,
      isElder,
      generation: isElder ? "elder" : "young",
      privacySettings: patch.privacySettings
        ? { ...user.privacySettings, ...patch.privacySettings }
        : user.privacySettings,
    };

    const nextUsers = allUsers.map((u) => (u.id === user.id ? updatedUser : u));
    persistUsers(nextUsers);

    api.updateUser(user.id, updatedUser).catch(() => {
      // keep local update if offline
    });
  };

  const updatePrivacy = (patch) => {
    if (!user) return;
    updateActiveProfile({
      privacySettings: { ...user.privacySettings, ...patch },
    });
  };

  const updateDisplayName = (displayName) => {
    const clean = (displayName || "").trim();
    if (!clean) return;
    updateActiveProfile({ displayName: clean });
  };

  const sendConnectionRequest = (toId, preferredTime = "") => {
    if (!user || !toId || user.id === toId) return null;
    const existing = connections.find(
      (c) =>
        (c.fromId === user.id && c.toId === toId) ||
        (c.fromId === toId && c.toId === user.id)
    );
    if (existing) return existing;

    const newConn = {
      id: makeId("conn"),
      fromId: user.id,
      toId,
      preferredTime: (preferredTime || "").trim(),
      status: "pending",
      messages: [],
      createdAt: new Date().toISOString(),
    };
    persistConnections([newConn, ...connections]);

    api.createConnection(newConn).catch(() => {
      // keep local copy if offline
    });

    return newConn;
  };

  const respondToConnection = (connId, action) => {
    if (action === "decline" || action === "remove") {
      persistConnections(connections.filter((c) => c.id !== connId));
      api.respondConnection(connId, "remove").catch(() => {
        // keep local state if offline
      });
      return;
    }
    const next = connections.map((c) =>
      c.id === connId ? { ...c, status: "accepted" } : c
    );
    persistConnections(next);
    api.respondConnection(connId, "accept").catch(() => {
      // keep local state if offline
    });
  };

  const sendMessage = (connId, text) => {
    const clean = (text || "").trim();
    if (!user || !connId || !clean) return;
    const msg = {
      id: makeId("msg"),
      senderId: user.id,
      senderName: user.displayName,
      text: clean,
      createdAt: new Date().toISOString(),
    };
    const next = connections.map((c) =>
      c.id === connId ? { ...c, messages: [...(c.messages || []), msg] } : c
    );
    persistConnections(next);

    api.sendConnectionMessage(connId, msg).catch(() => {
      // keep local copy if offline
    });
  };

  const signOut = () => {
    setActiveUserId(null);
    clearRole();
    try {
      localStorage.removeItem(ACTIVE_USER_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        allUsers,
        connections,
        activeRole,
        activeRoleKey: effectiveRoleKey,
        rolePaths: ROLE_PATHS,
        selectRole,
        clearRole,
        createAccount,
        loginAccount,
        switchUser,
        signInAs,
        updateProfile: updateActiveProfile,
        updatePrivacy,
        updateDisplayName,
        sendConnectionRequest,
        respondToConnection,
        sendMessage,
        refreshCommunity: syncFromCloud,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
