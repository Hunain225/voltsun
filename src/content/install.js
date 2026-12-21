// From Syed Umer Shah's assignment and presentation
import { JobMix } from '../components/Toys.jsx'

export default {
  idea: {
    label: 'The idea',
    title: 'One company for the whole life of a system',
    lead: 'Umer began with a panel-cleaning idea, then asked what owners need before, during and after installation.',
    photo: 'install-lift',
    alt: 'Two installers lifting a solar panel into place on a roof',
    blocks: [
      {
        kind: 'defs', title: 'Three ways the idea was found',
        items: [
          ['Watching trends', 'More homes want solar, equipment keeps improving, and rules for small power producers are developing.'],
          ['Solving problems', 'Buyers struggle to size a system, compare brands, arrange safe fitting and understand inverter alerts.'],
          ['Finding a gap', 'Installers, sellers, electricians and cleaners all exist. Few take responsibility for all of it.'],
        ],
      },
      {
        kind: 'steps', title: 'From a thought to a plan', tone: 'mist',
        items: [
          ['Preparation', 'Study solar, small wind, safety standards and local prices.'],
          ['Incubation', 'Think about how people choose installers and arrange maintenance.'],
          ['Insight', 'Many would prefer one dependable provider from start to finish.'],
          ['Evaluation', 'Test demand, supplier prices, wind conditions and legal needs.'],
          ['Elaboration', 'Prepare packages, staffing, procedures and projections.'],
        ],
      },
      {
        kind: 'photo', title: 'Four services under one name',
        list: ['Solar installation: load check, survey, design, fitting and testing', 'Solar care: cleaning, inspections and fault finding, now run by Hunain’s team', 'Small wind installation, only where the site suits it', 'Wind turbine care: blades, tower, controller and wiring'],
        photo: 'install-roof', alt: 'Two workers in helmets and safety vests beside solar panels on a house roof',
      },
      {
        kind: 'defs', title: 'Is it a real opportunity?', tone: 'mist',
        items: [
          ['Attractive', 'Customers value lower energy costs, reliable backup and continued support. Willingness to pay still has to be tested.'],
          ['Timely', 'Renewable energy use is rising and electricity costs are changing now.'],
          ['Durable', 'Installed systems need monitoring and maintenance for years.'],
          ['Tied to a service', 'Four defined service lines with written scopes and packages.'],
        ],
      },
      {
        kind: 'photo', title: 'Where it starts', flip: true,
        body: [
          'The first customers are homeowners and small commercial premises in Gulshan-e-Iqbal, North Nazimabad, PECHS, DHA and nearby commercial areas.',
          'Schools, clinics, offices, shops, warehouses, farmhouses and property managers come next.',
        ],
        photo: 'karachi-road', alt: 'A busy main road and apartment blocks in Nazimabad, Karachi', cap: 'Nazimabad, Karachi',
      },
      {
        kind: 'risks', title: 'What the start-up must have', tone: 'mist',
        items: [
          ['Experience', 'The team must develop or hire knowledge of solar, small wind, electrical safety, customer service and project management.'],
          ['A genuine need', 'Customer interviews must confirm that buyers want reliable installation, maintenance and support.'],
          ['Enough resources', 'Trained people, tools, protective equipment, transport, suppliers, working capital and technical supervision.'],
          ['Customers willing to buy', 'Paid pilot jobs, deposits and signed contracts are stronger proof than verbal interest.'],
          ['A sound business model', 'Project margins, one-time inspections, care plans and commercial contracts give several income streams.'],
        ],
      },
    ],
  },

  feasibility: {
    label: 'Feasibility',
    title: 'Promising, if the pilot proves the demand',
    lead: 'The report’s verdict is conditional. Go ahead with a paid pilot only after supplier quotations, technical checks and customer testing.',
    photo: 'install-inverter',
    alt: 'A solar inverter and disconnect switch mounted on a wall',
    blocks: [
      {
        kind: 'table', title: 'First screen', wide: true,
        head: ['Area', 'What we found'],
        rows: [
          ['Strength of the idea', 'Positive. Installation and maintenance together meet several customer needs.'],
          ['Industry', 'Promising but competitive. Equipment prices and regulations can change.'],
          ['Customers', 'Easy to identify. Willingness to pay needs primary research.'],
          ['Founder', 'Technical skill must be built through hiring, training and partnerships.'],
          ['Money', 'Rs 6 million to start. Customer deposits and staged growth are essential.'],
        ],
      },
      {
        kind: 'costs', title: 'Where the Rs 6 million goes', tone: 'mist',
        intro: 'Panels and inverters are not in this list. They are ordered only after a customer pays a deposit.',
        items: [
          ['Working capital', 1500000, 'Payroll, fuel, rent and operating cash'],
          ['Transport setup and branding', 1200000, 'Used or leased vehicle'],
          ['Solar tools and test equipment', 650000],
          ['Protective and roof-access gear', 450000],
          ['Wind service tools', 350000],
          ['Spare parts and consumables', 350000],
          ['Contingency', 300000],
          ['Cleaning and inspection equipment', 250000],
          ['Workspace deposit and furniture', 250000],
          ['Registration, advice and insurance', 250000],
          ['Marketing and uniforms', 250000],
          ['Website, booking and records', 200000],
        ],
        note: 'Planning estimates, to be replaced with at least three written quotations for major items.',
      },
      {
        kind: 'custom', title: 'What mix of jobs covers the month?', C: JobMix,
        intro: 'The report’s own example is 6 solar jobs, 1 wind job and 40 maintenance jobs.',
      },
      {
        kind: 'table', title: 'Who else is in the market', tone: 'mist', wide: true,
        head: ['Competitor', 'Their strength', 'Our answer'],
        rows: [
          ['Solar installation companies', 'Equipment access and experience', 'Better after-sales care and documented work'],
          ['Independent cleaners', 'Lower prices, flexible booking', 'Wider preventive care, service records and safety'],
          ['Equipment retailers', 'Stock and brand knowledge', 'Independent site assessment, start to finish'],
          ['Electricians', 'Local and skilled at repairs', 'Qualified partners following solar-specific procedures'],
          ['Doing it yourself', 'No fee', 'Explain the safety risks and offer convenient care'],
        ],
      },
      {
        kind: 'risks', title: 'Five forces in this industry',
        items: [
          ['Rivalry: high', 'Customers compare prices and brands. Being different and supporting people after the sale matters.'],
          ['Buyers: high power', 'Homes are price-sensitive. A written scope and proof of quality reduce price-only competition.'],
          ['Suppliers: medium to high', 'Imported equipment and exchange rates move prices. Several approved suppliers reduce the risk.'],
          ['Substitutes: medium to high', 'People can clean panels themselves or call an electrician.'],
          ['New entrants: medium', 'Small firms can enter, but skill, safety systems, trust and capital are barriers.'],
        ],
      },
      {
        kind: 'list', title: 'What we ask customers in the concept test', tone: 'mist',
        intro: 'The plan is 40 to 60 interviews. No results are claimed yet.',
        items: ['Do you own or plan to install solar or wind?', 'What is your main problem in choosing or maintaining it?', 'Would you prefer one company for both?', 'Which service would you buy first?', 'What price seems reasonable?', 'Would you pay a deposit after a written quotation?', 'What would make you trust us?'],
      },
    ],
  },

  plan: {
    label: 'Business plan',
    title: 'A loss in year one, a profit by year two',
    lead: 'Deposits pay for equipment, maintenance brings steady income, and the team grows only as jobs do.',
    photo: 'karachi',
    alt: 'The Karachi skyline seen from Clifton',
    blocks: [
      {
        kind: 'years', title: 'Three-year projection', profitLabel: 'Operating result',
        revenue: [22950000, 49350000, 79560000], profit: [-3157500, 1072500, 6234000],
        notes: ['30 solar, 4 wind and 450 maintenance jobs.', '60 solar, 10 wind and 900 maintenance jobs.', '90 solar, 16 wind and 1,500 maintenance jobs.'],
        note: 'Illustrative estimates before tax, finance costs and depreciation. Maintenance income here overlaps with Panel Care now that we work as one group.',
      },
      {
        kind: 'table', title: 'How each job earns', tone: 'mist',
        head: ['Job', '#Average invoice (Rs)', '#Share we keep'],
        rows: [['Solar installation', '550,000', '10%'], ['Small wind installation', '600,000', '15%'], ['Maintenance visit', '9,000', '65%']],
        note: 'Year 1 averages. The share is before fixed costs such as salaries and rent.',
      },
      {
        kind: 'defs', title: 'The business model',
        items: [
          ['Strategy', 'Residential and commercial customers, installation joined to maintenance, and safety and records as the difference.'],
          ['Resources', 'Technicians, tools, protective gear, transport, supplier relationships and working capital.'],
          ['Money', 'Project margins, single visits, annual contracts, deposits and controlled fixed costs.'],
          ['Operations', 'Survey, quote, buy, install, test, hand over, then scheduled care.'],
        ],
      },
      {
        kind: 'defs', title: 'Marketing', tone: 'mist',
        items: [
          ['Product', 'Solar and wind installation, complete maintenance, inspection and repair.'],
          ['Price', 'Itemised quotations based on size, brand, battery, roof access and labour.'],
          ['Place', 'Karachi first, always at the customer’s premises, with teams scheduled by area.'],
          ['Promotion', 'Social media, WhatsApp Business, referrals, housing societies and permission-based project photos.'],
        ],
      },
      {
        kind: 'table', title: 'The team it needs', wide: true,
        head: ['Role', 'Main job'],
        rows: [
          ['Founder and managing director', 'Strategy, finance, customers and supplier agreements'],
          ['Operations manager', 'Scheduling, buying, quality checks and job costing'],
          ['Solar technical supervisor', 'Reviews designs, oversees installation and testing'],
          ['Wind technical partner', 'Reviews sites, turbine choice, tower and foundation'],
          ['Field technicians', 'Installation support, cleaning and inspections'],
          ['Customer support', 'Bookings, quotations, records and reminders'],
        ],
      },
      {
        kind: 'timeline', title: 'The first year', tone: 'mist',
        items: [
          ['Weeks 1 to 3', 'Research', 'Interviews, concept test, competitor checks, supplier quotations and wind research.', '40 to 60 responses'],
          ['Weeks 4 to 6', 'Legal and business setup', 'Choose the legal structure, register, find a workspace and open accounts.'],
          ['Weeks 5 to 7', 'Equipment and procedures', 'Buy essential tools, write safety procedures, qualify suppliers and partners.', 'staff trained'],
          ['Weeks 8 to 10', 'Pilot', 'Complete paid solar and service jobs, with wind only where it is technically suitable.', '10 to 15 jobs'],
          ['Weeks 11 to 12', 'Improve', 'Review prices, routes, checklists, warranties and complaints.'],
          ['Months 4 to 6', 'Controlled launch', 'Promote packages and build referral partnerships.'],
          ['Months 7 to 12', 'Growth', 'Approach institutions, property managers and installer partners.'],
        ],
      },
      {
        kind: 'risks', title: 'Risks and responses',
        items: [
          ['Electric shock or fire', 'Qualified people, isolation procedures, protection devices and testing.'],
          ['A fall from a roof', 'Protective gear, trained staff, site checks and the authority to stop work.'],
          ['A wind site that does not suit', 'Measure the wind, study obstacles and refuse unsuitable sites.'],
          ['Equipment prices change', 'Short quotation validity, supplier confirmation, deposits and price adjustment clauses.'],
          ['Low demand', 'Paid pilot, interviews, staged hiring and a cash reserve.'],
          ['Warranty disputes', 'Written scope, approved brands and serial-number records.'],
          ['Rules change', 'Follow NEPRA, K-Electric and government requirements closely.'],
          ['Cash runs short', 'Customer advances, milestone billing and weekly cash forecasts.'],
        ],
      },
      {
        kind: 'stats', title: 'How the Rs 6 million could be raised', tone: 'ink',
        items: [
          [{ to: 2, pre: 'Rs ', post: ' million' }, 'from the founder'],
          [{ to: 2, pre: 'Rs ', post: ' million' }, 'from a partner or family'],
          [{ to: 2, pre: 'Rs ', post: ' million' }, 'from small-business financing'],
        ],
        note: 'A proposed mix, not a confirmed commitment.',
      },
    ],
  },
}
