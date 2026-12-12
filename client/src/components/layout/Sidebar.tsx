import { CloseOutlined, LogoutOutlined, MenuOutlined, MinusOutlined, MoonOutlined, PlusOutlined, RedoOutlined, SunOutlined, UserOutlined } from '@ant-design/icons';
import { Avatar, Button, Layout, Menu, Tooltip } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useSidebarItems } from '../../constant/sidebarItems';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { getCurrentUser, logoutUser } from '../../redux/services/authSlice';
import { useThemeMode } from '../../theme/ThemeContext';
import userProPic from '../../assets/User.png';
import PharmacyLogo from '../branding/PharmacyLogo';
import { getPersistedProfileUser } from '../../utils/profileStorage';

const { Content, Sider } = Layout;

const languageLabels = {
  fa: 'دری',
  ps: 'پښتو',
  en: 'English',
} as const;

const Sidebar = () => {
  const [isMobileSidebar, setIsMobileSidebar] = useState(() => typeof window !== 'undefined' && window.innerWidth < 992);
  const [collapsed, setCollapsed] = useState(() => typeof window !== 'undefined' && window.innerWidth < 992);
  const [zoomFactor, setZoomFactor] = useState(() => Number(localStorage.getItem('pharmacy.zoomFactor') || 1));
  const dispatch = useAppDispatch();
  const user = useAppSelector(getCurrentUser);
  const items = useSidebarItems(user);
  const { language, setLanguage, t, dir } = useLanguage();
  const { mode, toggleMode } = useThemeMode();
  const navigate = useNavigate();
  const location = useLocation();
  const selectedKey = location.pathname === '/' ? '/' : `/${location.pathname.split('/')[1]}`;
  const savedProfile = getPersistedProfileUser();
  const profileAvatar = user?.avatar || savedProfile?.avatar || userProPic;

  const handleClick = () => {
    dispatch(logoutUser());
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const setZoom = async (factor: number) => {
    const next = await window.pharmacyZoom?.set(factor);
    const persisted = Number(next || factor || 1);
    localStorage.setItem('pharmacy.zoomFactor', String(persisted));
    setZoomFactor(persisted);
  };

  useEffect(() => {
    window.pharmacyZoom?.set(zoomFactor);
  }, [zoomFactor]);

  useEffect(() => {
    if (isMobileSidebar) setCollapsed(true);
  }, [location.pathname, isMobileSidebar]);

  useEffect(() => {
    if (!isMobileSidebar || collapsed) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCollapsed(true);
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isMobileSidebar, collapsed]);

  return (
    <Layout className='app-shell' dir={dir}>
      <header className='app-navbar' aria-label={t('appName')}>
        <div className='app-navbar__identity'>
          <Button className='app-nav-toggle' aria-label={collapsed ? 'Open navigation menu' : 'Close navigation menu'} aria-expanded={!collapsed} aria-controls='primary-navigation' icon={collapsed ? <MenuOutlined /> : <CloseOutlined />} onClick={() => setCollapsed((value) => !value)} />
          <PharmacyLogo size={38} showText title={t('appName')} tone='light' />
        </div>
        <div className='app-navbar__actions'>
          <div className='language-switcher navbar-language-switcher' role='group' aria-label='Language'>
            {(['fa', 'ps', 'en'] as const).map((item) => (
              <button className={language === item ? 'active' : ''} onClick={() => setLanguage(item)} key={item} type='button' aria-pressed={language === item}>{languageLabels[item]}</button>
            ))}
          </div>
          <div className='navbar-zoom-controls' role='group' aria-label='Zoom controls'>
            <Tooltip title='Zoom out'><Button aria-label='Zoom out' icon={<MinusOutlined />} onClick={() => setZoom(zoomFactor - 0.1)} /></Tooltip>
            <Tooltip title='Reset zoom'><Button aria-label='Reset zoom' icon={<RedoOutlined />} onClick={() => setZoom(1)} /></Tooltip>
            <Tooltip title='Zoom in'><Button aria-label='Zoom in' icon={<PlusOutlined />} onClick={() => setZoom(zoomFactor + 0.1)} /></Tooltip>
          </div>
          <Tooltip title={mode === 'dark' ? t('lightMode') : t('darkMode')}><Button className='navbar-action-button theme-toggle-button' aria-label={mode === 'dark' ? t('lightMode') : t('darkMode')} icon={mode === 'dark' ? <SunOutlined /> : <MoonOutlined />} onClick={toggleMode} /></Tooltip>
          <Tooltip title={t('logout')}><Button className='navbar-action-button logout-button' aria-label={t('logout')} icon={<LogoutOutlined />} onClick={handleClick}><span>{t('logout')}</span></Button></Tooltip>
        </div>
      </header>
      <Layout className='app-workspace'>
      {isMobileSidebar && !collapsed && (
        <button
          type='button'
          className='mobile-drawer-backdrop'
          aria-label='Close navigation menu'
          onClick={() => setCollapsed(true)}
        />
      )}
      <Sider
        breakpoint='lg'
        collapsed={collapsed}
        collapsedWidth={isMobileSidebar ? 0 : 76}
        collapsible
        onBreakpoint={(broken) => {
          setIsMobileSidebar(broken);
          setCollapsed(broken);
        }}
        onCollapse={setCollapsed}
        width={264}
        className='app-sidebar'
        id='primary-navigation'
      >
        <div className='sidebar-profile'>
          <Avatar size={42} src={profileAvatar} icon={<UserOutlined />} className='sidebar-profile__avatar' />
          <div className='sidebar-profile__meta'>
            <strong>{user?.name || t('admin')}</strong>
            <span>{user?.role || user?.email || '-'}</span>
          </div>
        </div>

        <Menu
          theme='dark'
          mode='inline'
          className='sidebar-menu'
          selectedKeys={[selectedKey]}
          items={items}
          onClick={() => {
            if (isMobileSidebar) setCollapsed(true);
          }}
        />

      </Sider>

      <Layout className='app-main-layout'>
        <Content className='app-content'>
          <div className='app-page-container'>
            <Outlet />
          </div>
        </Content>
      </Layout>
      </Layout>
    </Layout>
  );
};

export default Sidebar;

