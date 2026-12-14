const website = 'https://renkim.com'
const link = (label: string, path: string) => ({ label, href: website + path })

export const contactUrl = website + '/contact-us/'
export const servicesUrl = website + '/services/'

type MenuGroup = { label: string; links: ReturnType<typeof link>[] }
type NavigationItem = { id: string; label: string; href?: string; columns: MenuGroup[][] }

export const renkimNavigation: NavigationItem[] = [
  {
    id: 'services',
    label: 'What We Do',
    columns: [
      [
        { label: 'Print & Mail', links: [
          link('Print Document', '/print-mail/print-document/'),
          link('Certified Mail', '/print-mail/certified-mail/'),
          link('MICR Check Printing', '/print-mail/micr-check-printing/'),
        ] },
        { label: 'Digital', links: [
          link('Email', '/digital-services/email/'),
          link('Text Message', '/digital-services/text-message/'),
        ] },
      ],
      [{ label: 'Ancillary Services', links: [
        link('Address Element Correction (AEC)', '/ancillary-services/address-element-correction-aec/'),
        link('Bankruptcy & Deceased', '/ancillary-services/bankruptcy-deceased/'),
        link('Email Verification', '/ancillary-services/email-verification/'),
        link('Litigious Scrub', '/ancillary-services/litigious-scrub/'),
        link('Lockbox', '/ancillary-services/lockbox/'),
        link('Phone Search', '/ancillary-services/phone-search/'),
        link('Return Mail Processing', '/ancillary-services/return-mail-processing/'),
        link('USPS CASS, DPV, NCOA', '/ancillary-services/usps-cass-dpv-ncoa/'),
        link('Vacant Address Search', '/ancillary-services/vacant-address-search/'),
      ] }],
      [{ label: 'Portal', links: [
        link('Renkim Vision', '/portal/renkim-vision/'),
        link('Electronic Bill Presentment', '/portal/electronic-bill-presentment/'),
        link('Payment Processing', '/portal/payment-processing/'),
        link('Renkim Reporting', '/portal/renkim-reporting/'),
      ] }],
    ],
  },
  {
    id: 'about', label: 'Who We Are', href: website + '/about-us/',
    columns: [[{ label: 'About Us', links: [
      link('Leadership', '/about-us/#leadership'),
      link('History', '/about-us/#history'),
      link('Core Values', '/about-us/#values'),
      link('The ESOP Advantage', '/the-esop-advantage/'),
    ] }]],
  },
  {
    id: 'industries', label: 'Who We Help', href: website + '/industries-served/',
    columns: [[{ label: 'Industries We Serve', links: [
      link('Automotive', '/industries-served/#automotive'),
      link('Class Action/Data Breach', '/industries-served/#class-action'),
      link('Financial', '/industries-served/#financial'),
      link('Government/Municipality', '/industries-served/#gov'),
      link('Healthcare', '/industries-served/#healthcare'),
      link('Mortgage', '/industries-served/#mortgage'),
      link('Receivables Management', '/industries-served/#receivables'),
      link('Telecom/Internet', '/industries-served/#telecom'),
      link('Utility', '/industries-served/#utility'),
    ] }]],
  },
  {
    id: 'resources', label: 'Resources',
    columns: [[{ label: 'Quick Links', links: [
      link('Compliance', '/compliance/'),
      link('Renkim on the Road', '/on-the-road/'),
      link('Renkim in the Community', '/in-the-community/'),
      link('Careers', '/careers/'),
    ] }]],
  },
]
