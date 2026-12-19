import { useState } from "react";
import { ROLE_PATHS } from "../data/roles";
import { AuthContext } from "../hooks/useAuth";

const ACTIVE_ROLE_KEY = "solace_active_role_v1";
const PROFILES_KEY = "solace_profiles_v1";

function buildInitialProfiles() {
  const map = {};
  for (const r of ROLE_PATHS) {
    map[r.key] = {
      id: r.id,
      displayName: r.defaultName,
      role: r.role,
      roleLabel: r.roleLabel,
      homePath: r.homePath,
      language: r.language,
      privacySettings: { ...r.privacySettings },
    };
  }
  return map;
}

function loadSavedProfiles() {
  const defaults = buildInitialProfiles();
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const merged = { ...defaults };
    for (const r of ROLE_PATHS) {
      if (parsed && parsed[r.key]) {
        merged[r.key] = {
          ...defaults[r.key],
          ...parsed[r.key],
          id: r.id,
          role: r.role,
          roleLabel: r.roleLabel,
          homePath: r.homePath,
          privacySettings: {
            ...defaults[r.key].privacySettings,
            ...(parsed[r.key].privacySettings || {}),
          },
        };
      }
    }
    return merged;
  } catch {
    return defaults;
  }
}

function loadSavedRoleKey() {
  try {
    const saved = localStorage.getItem(ACTIVE_ROLE_KEY);
    if (saved && ROLE_PATHS.some((r) => r.key === saved)) {
      return saved;
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [profiles, setProfiles] = useState(loadSavedProfiles);
  const [activeRoleKey, setActiveRoleKey] = useState(loadSavedRoleKey);

  const activeRole = ROLE_PATHS.find((r) => r.key === activeRoleKey) || null;
  const user = activeRoleKey ? profiles[activeRoleKey] || null : null;

  const persistProfiles = (next) => {
    setProfiles(next);
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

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

  const signInAs = (account) => {
    if (!account) return;
    const roleObj =
      ROLE_PATHS.find((r) => r.key === account.role) ||
      ROLE_PATHS.find((r) => r.id === account.id);
    if (!roleObj) return;

    const nextProfiles = {
      ...profiles,
      [roleObj.key]: {
        ...profiles[roleObj.key],
        ...account,
        id: roleObj.id,
        role: roleObj.role,
        roleLabel: roleObj.roleLabel,
        homePath: roleObj.homePath,
      },
    };
    persistProfiles(nextProfiles);
    setActiveRoleKey(roleObj.key);
    try {
      localStorage.setItem(ACTIVE_ROLE_KEY, roleObj.key);
    } catch {
      // ignore
    }
  };

  const updateActiveProfile = (patch) => {
    if (!activeRoleKey || !profiles[activeRoleKey]) return;
    const current = profiles[activeRoleKey];
    const nextProfiles = {
      ...profiles,
      [activeRoleKey]: {
        ...current,
        ...patch,
        privacySettings: patch.privacySettings
          ? { ...current.privacySettings, ...patch.privacySettings }
          : current.privacySettings,
      },
    };
    persistProfiles(nextProfiles);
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

  const signOut = () => {
    clearRole();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeRole,
        activeRoleKey,
        profiles,
        rolePaths: ROLE_PATHS,
        selectRole,
        clearRole,
        signInAs,
        updateProfile: updateActiveProfile,
        updatePrivacy,
        updateDisplayName,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
