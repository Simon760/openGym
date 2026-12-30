import { useStore } from '../store/useStore.js'
import { t } from '../lib/i18n.js'
import Icon from '../components/Icon.jsx'
import { Button } from '../components/ui.jsx'
import { APP_NAME } from '../lib/brand.js'

/** The hub build when it could not open: no sign-in to offer here, only why, and another try. */
export default function HubOpening() {
  const { hub, boot } = useStore()
  if (!hub) return null   // on the way to another page of the hub
  return (
    <div className="narrow" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '78vh', textAlign: 'center' }}>
      <div style={{ fontSize: 54, display: 'flex', justifyContent: 'center', color: 'var(--acc)' }}><Icon name="dumbbell" /></div>
      <h1 style={{ fontSize: 34, fontWeight: 700, letterSpacing: '-.028em', margin: '10px 0 4px' }}>{APP_NAME}</h1>
      <div className="muted" role="status" style={{ marginBottom: 30 }}>
        {hub === 'outside' ? t('BodyEvolve now opens from RTM Hub.') : t('Your data is not answering right now. Nothing is lost.')}
      </div>
      {hub === 'down' && <Button variant="primary" onClick={boot}>{t('Try again')}</Button>}
    </div>
  )
}
