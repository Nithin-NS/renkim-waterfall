import CustomerInput from '../components/artwork/CustomerInput.vue'
import DataPacket from '../components/artwork/DataPacket.vue'
import DeliveryConfirmation from '../components/artwork/DeliveryConfirmation.vue'
import IntelligenceEngine from '../components/artwork/IntelligenceEngine.vue'
import WaterfallPathways from '../components/artwork/WaterfallPathways.vue'
import EmailChannel from '../components/channels/EmailChannel.vue'
import MessagingChannel from '../components/channels/MessagingChannel.vue'
import PrintMailChannel from '../components/channels/PrintMailChannel.vue'
import ReportingDashboard from '../components/reporting/ReportingDashboard.vue'
import { outcomes } from './outcomes'
import { artworkLayouts } from './artwork'
import type { GlyphName } from '../artwork/icons/glyphs'

export const components = [
  { key: 'input', label: 'Customer input', viewBox: '-6 -12 158 135', component: CustomerInput },
  { key: 'engine', label: 'Intelligence engine', viewBox: '-9 -9 356 181', component: IntelligenceEngine },
  { key: 'pathways', label: 'Waterfall pathways', viewBox: '130 96 565 370', component: WaterfallPathways, props: { layout: artworkLayouts.desktop, mobile: false } },
  { key: 'email-terminal', label: 'Email terminal', viewBox: '-8 -7 148 125', component: EmailChannel },
  { key: 'messaging-terminal', label: 'SMS / MMS terminal', viewBox: '-8 -7 148 125', component: MessagingChannel },
  { key: 'print-mail-terminal', label: 'Print & mail terminal', viewBox: '-8 -7 148 125', component: PrintMailChannel },
  { key: 'reporting', label: 'Reporting dashboard', viewBox: '-8 -8 288 120', component: ReportingDashboard },
  { key: 'data-packet', label: 'Data packet', viewBox: '2 -3 36 28', component: DataPacket },
  { key: 'confirmation', label: 'Delivery confirmation', viewBox: '-14 -14 28 28', component: DeliveryConfirmation },
]

const channelIcons = [
  { icon: 'email', label: 'Email' },
  { icon: 'sms', label: 'SMS' },
  { icon: 'mms', label: 'MMS' },
  { icon: 'print', label: 'Print' },
  { icon: 'mail', label: 'Mail' },
] satisfies { icon: GlyphName; label: string }[]

export const glyphPreviews = [
  ...channelIcons.map(({ icon, label }) => ({ key: icon, label, viewBox: '0 0 24 24', icon, showLabel: false })),
  ...outcomes.map(({ icon, label }) => ({ key: icon, label, viewBox: '0 0 224 42', icon, showLabel: true })),
]
