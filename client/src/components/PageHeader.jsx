import { SectionLabel } from './ui'

export const PageHeader = ({ eyebrow, title, description, children }) => (
  <section className="border-b border-outline-variant">
    <div className="mx-auto flex w-full max-w-shell flex-col items-center gap-gutter-sm px-gutter-lg py-section text-center md:px-page-margin">
      {eyebrow ? <SectionLabel>{eyebrow}</SectionLabel> : null}
      <h1 className="max-w-2xl font-display text-display-lg-mobile text-balance text-on-surface md:text-display-lg">
        {title}
      </h1>
      {description ? (
        <p className="max-w-xl font-body text-body-lg text-on-surface-variant">{description}</p>
      ) : null}
      {children}
    </div>
  </section>
)
