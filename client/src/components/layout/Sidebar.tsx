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
      {isMobileSidebar && !collapsed && (
        <button
          type='button'
          className='mobile-drawer-backdrop'
          aria-label='Close navigation menu'
          onClick={() => setCollapsed(true)}
        />
      )}
      <header className='mobile-app-navbar' aria-label={t('appName')}>
        <div className='mobile-app-navbar__top'>
          <PharmacyLogo size={36} showText title={t('appName')} tone='light' />
          <Button
            className='mobile-nav-toggle'
            aria-label={collapsed ? 'Open navigation menu' : 'Close navigation menu'}
            aria-expanded={!collapsed}
            aria-controls='primary-navigation'
            icon={collapsed ? <MenuOutlined /> : <CloseOutlined />}
            onClick={() => setCollapsed((value) => !value)}
          />
        </div>
        <div className='mobile-app-navbar__actions'>
          <div className='language-switcher mobile-language-switcher' role='group' aria-label='Language'>
            {(['fa', 'ps', 'en'] as const).map((item) => (
              <button
                className={language === item ? 'active' : ''}
                onClick={() => setLanguage(item)}
                key={item}
                type='button'
                aria-pressed={language === item}
              >
                {languageLabels[item]}
              </button>
            ))}
          </div>
          <Tooltip title={mode === 'dark' ? t('lightMode') : t('darkMode')}>
            <Button
              className='theme-toggle-button mobile-navbar-icon-button'
              aria-label={mode === 'dark' ? t('lightMode') : t('darkMode')}
              onClick={toggleMode}
              icon={mode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
            />
          </Tooltip>
          <Tooltip title={t('logout')}>
            <Button
              className='logout-button mobile-navbar-icon-button'
              aria-label={t('logout')}
              onClick={handleClick}
              icon={<LogoutOutlined />}
            />
          </Tooltip>
        </div>
      </header>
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
        <div className='sidebar-brand'>
          <PharmacyLogo size={46} showText title={t('appName')} tone='light' />
          <div className='sidebar-desktop-controls'>
            <div className='language-switcher'>
              {(['fa', 'ps', 'en'] as const).map((item) => (
                <button
                  className={language === item ? 'active' : ''}
                  onClick={() => setLanguage(item)}
                  key={item}
                  type='button'
                  aria-pressed={language === item}
                >
                  {languageLabels[item]}
                </button>
              ))}
            </div>
            <Tooltip title={mode === 'dark' ? t('lightMode') : t('darkMode')} placement={dir === 'rtl' ? 'left' : 'right'}>
              <Button
                className='theme-toggle-button'
                onClick={toggleMode}
                icon={mode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
                block
              >
                <span className='theme-toggle-button__text'>{mode === 'dark' ? t('lightMode') : t('darkMode')}</span>
              </Button>
            </Tooltip>
          </div>
          <div className='language-switcher sidebar-zoom-controls'>
            <Tooltip title='Zoom out'>
              <button type='button' onClick={() => setZoom(zoomFactor - 0.1)}><MinusOutlined /></button>
            </Tooltip>
            <Tooltip title='Reset zoom'>
              <button type='button' onClick={() => setZoom(1)}><RedoOutlined /></button>
            </Tooltip>
            <Tooltip title='Zoom in'>
              <button type='button' onClick={() => setZoom(zoomFactor + 0.1)}><PlusOutlined /></button>
            </Tooltip>
          </div>
        </div>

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

        <div className='sidebar-footer'>
          <Button className='logout-button' onClick={handleClick} icon={<LogoutOutlined />} block>
            <span className='logout-button__text'>{t('logout')}</span>
          </Button>
        </div>
      </Sider>

      <Layout className='app-main-layout'>
        <Content className='app-content'>
          <div className='app-page-container'>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default Sidebar;
