import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Routes } from '../routes';
import { useProfileQuery } from '../../../../profile/infrastructure/store/Profile.queries';
import { useAuthMutations } from '../../../../auth/infrastructure/store/Auth.mutations';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';
import styles from './Navbar.module.css';

interface NavbarState {
  dropdownOpen: boolean;
  mobileMenuOpen: boolean;
}

const initialState: NavbarState = {
  dropdownOpen: false,
  mobileMenuOpen: false,
};

export function Navbar() {
  const [state, setState] = useState<NavbarState>(initialState);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const profileQuery = useProfileQuery();
  const mutations = useAuthMutations();

  const user = profileQuery.user();
  const isAuthenticated = user.isSome();
  const displayName = user.fold(
    () => '',
    (u) => u.displayName
  );
  const isAdmin = user.fold(
    () => false,
    (u) => u.isAdmin
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setState((prev) => ({ ...prev, dropdownOpen: false }));
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = () => {
    setState((prev) => ({ ...prev, dropdownOpen: !prev.dropdownOpen }));
  };

  const closeDropdown = () => {
    setState((prev) => ({ ...prev, dropdownOpen: false }));
  };

  const toggleMobileMenu = () => {
    setState((prev) => ({ ...prev, mobileMenuOpen: !prev.mobileMenuOpen }));
  };

  const closeMobileMenu = () => {
    setState((prev) => ({ ...prev, mobileMenuOpen: false }));
  };

  const handleLogout = async () => {
    await mutations.logout.mutateAsync();
    setState(initialState);
    navigate(Routes.Login);
  };

  const getInitials = (name: string) => {
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navbarContent}>
        <div className={styles.leftSection}>
          <button className={styles.hamburger} onClick={toggleMobileMenu} aria-label="Toggle menu">
            <span className={`${styles.hamburgerLine} ${state.mobileMenuOpen ? styles.hamburgerLineOpen : ''}`} />
            <span className={`${styles.hamburgerLine} ${state.mobileMenuOpen ? styles.hamburgerLineOpen : ''}`} />
            <span className={`${styles.hamburgerLine} ${state.mobileMenuOpen ? styles.hamburgerLineOpen : ''}`} />
          </button>
          <Link to={Routes.Home} className={styles.logo}>
            Solo Dev
          </Link>
          <div className={styles.navLinks}>
            {isAdmin && (
              <NavLink
                to={Routes.Users}
                className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
              >
                Users
              </NavLink>
            )}
          </div>
        </div>
        <div className={styles.actions}>
          {isAuthenticated ? (
            <div className={styles.userMenu} ref={dropdownRef}>
              <button className={styles.avatarButton} onClick={toggleDropdown}>
                <span className={styles.avatar}>{getInitials(displayName)}</span>
                <span className={styles.displayName}>{displayName}</span>
                <span className={`${styles.chevron} ${state.dropdownOpen ? styles.chevronOpen : ''}`}>&#9660;</span>
              </button>
              <div className={`${styles.dropdown} ${state.dropdownOpen ? styles.dropdownOpen : ''}`}>
                <div className={styles.dropdownHeader}>
                  <span className={styles.dropdownName}>{displayName}</span>
                  <span className={styles.dropdownRole}>{isAdmin ? 'Administrator' : 'User'}</span>
                </div>
                <div className={styles.dropdownDivider} />
                <Link to={Routes.Profile} className={styles.dropdownItem} onClick={closeDropdown}>
                  Profile
                </Link>
                <div className={styles.dropdownDivider} />
                <button className={styles.logoutButton} onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <Link to={Routes.Login} className={styles.loginButton}>
              Sign In
            </Link>
          )}
          <ThemeToggle />
        </div>
      </div>
      <>
        <div
          className={`${styles.mobileOverlay} ${state.mobileMenuOpen ? styles.mobileOverlayOpen : ''}`}
          onClick={closeMobileMenu}
        />
        <div className={`${styles.mobileMenu} ${state.mobileMenuOpen ? styles.mobileMenuOpen : ''}`}>
          <div className={styles.mobileMenuContent}>
            <NavLink
              to={Routes.Home}
              end
              className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`}
              onClick={closeMobileMenu}
            >
              Home
            </NavLink>
            <NavLink
              to={Routes.Health}
              className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`}
              onClick={closeMobileMenu}
            >
              Health
            </NavLink>
            {isAuthenticated ? (
              <NavLink
                to={Routes.Profile}
                className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`}
                onClick={closeMobileMenu}
              >
                Profile
              </NavLink>
            ) : (
              <NavLink
                to={Routes.Login}
                className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`}
                onClick={closeMobileMenu}
              >
                Sign In
              </NavLink>
            )}
            {isAdmin && (
              <NavLink
                to={Routes.Users}
                className={({ isActive }) => `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`}
                onClick={closeMobileMenu}
              >
                Users
              </NavLink>
            )}
          </div>
        </div>
      </>
    </nav>
  );
}
