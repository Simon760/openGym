import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { t } from '../lib/i18n.js'
import { APP_NAME } from '../lib/brand.js'
import { digestSheet } from '../sheets.jsx'
import Icon from './Icon.jsx'

/**
 * The navigation of a computer screen: a column down the left, always there.
 *
 * On a phone the tab bar sits under the thumb; on a desk the same five places at the bottom of
 * a 1440 px window are a long way from everything else on screen, and floating over the content
 * they covered the last card of every page. The CSS shows one or the other by width (index.css,
 * "computer"), so both are always rendered and neither needs to know the screen size.
 */
function Item({ on, icon, label, onClick }) {
  return <button className={'sn-item' + (on ? ' on' : '')} onClick={onClick}>
    <Icon name={icon} /><span>{label}</span>
  </button>
}

export default function SideNav() {
  const nav = useNavigate()
  const loc = useLocation()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const isGuest = useStore(s => s.isGuest())
  if (!user && !isGuest) return null
  const cur = loc.pathname.split('/')[1] || 'home'
  const on = k => cur === k || (cur === 'history' && k === 'stats')
  return (
    <nav id="sidenav">
      <div className="sn-brand"><span className="sn-logo"><Icon name="dumbbell" /></span>{APP_NAME}</div>
      <button className={'sn-start' + (S.active ? ' rec' : '')} onClick={() => nav('/workout')}>
        <Icon name={S.active ? 'play' : 'dumbbell'} />
        <span>{S.active ? t('Resume') + ' · ' + S.active.name : t('Start workout')}</span>
      </button>
      <Item on={on('home')} icon="house" label={t('Home')} onClick={() => nav('/home')} />
      <Item on={on('plan')} icon="calendar" label={t('Plan')} onClick={() => nav('/plan')} />
      <Item on={on('stats')} icon="chart" label={t('Stats')} onClick={() => nav('/stats')} />
      <Item on={on('library')} icon="list" label={t('Exercises')} onClick={() => nav('/library')} />
      <div className="sn-gap" />
      <Item icon="clipboard" label={t('Send to your coach')} onClick={() => digestSheet()} />
      <Item on={on('settings')} icon="gear" label={t('Settings')} onClick={() => nav('/settings')} />
      {user && <div className="sn-user">{user.name}</div>}
    </nav>
  )
}
