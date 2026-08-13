import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

const API_BASE_URL = "https://syncsphere-hiv6.onrender.com"

type Course = {
    courseName: string
    courseCode: string
    description: string
    mainCategory: string
    shortCourse: string
    courseType: string
    pricePaise: number
    priceUsdCents: number
    mangoId: string
    refundable: boolean
}

type CountryResponse = { country_code: "IN" | "US" }
type LoadState = "loading" | "error" | "empty" | "ready"

export type SkillpathLandingProps = {
    sectionTitle: string
    accentColor: string
    style?: React.CSSProperties
}

const defaultProps: SkillpathLandingProps = {
    sectionTitle: "Find your next skill",
    accentColor: "#7C3AED",
}

function formatPrice(course: Course, country: "IN" | "US") {
    if (country === "IN") {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(course.pricePaise / 100)
    }

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(course.priceUsdCents / 100)
}

/**
 * A complete, drop-in Framer code component for the Skillpath landing page.
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 1400
 */
export default function SkillpathLanding({
    sectionTitle,
    accentColor,
    style,
}: SkillpathLandingProps) {
    const [courses, setCourses] = React.useState<Course[]>([])
    const [country, setCountry] = React.useState<"IN" | "US">("US")
    const [state, setState] = React.useState<LoadState>("loading")
    const [search, setSearch] = React.useState("")
    const [sortByPrice, setSortByPrice] = React.useState(false)
    const [refreshKey, setRefreshKey] = React.useState(0)

    React.useEffect(() => {
        const controller = new AbortController()

        async function loadCourses() {
            setState("loading")

            try {
                // Both requests are GET requests. The country is allowed to fail independently.
                const [coursesResult, countryResult] = await Promise.allSettled([
                    fetch(`${API_BASE_URL}/assignment/course-data`, {
                        method: "GET",
                        signal: controller.signal,
                    }),
                    fetch(`${API_BASE_URL}/assignment/country-code`, {
                        method: "GET",
                        signal: controller.signal,
                    }),
                ])

                if (coursesResult.status === "rejected" || !coursesResult.value.ok) {
                    throw new Error("Could not load courses")
                }

                const nextCourses: Course[] = await coursesResult.value.json()
                if (!Array.isArray(nextCourses)) throw new Error("Invalid course response")

                // If location is temporarily unavailable, use USD rather than hiding valid courses.
                if (countryResult.status === "fulfilled" && countryResult.value.ok) {
                    const location: CountryResponse = await countryResult.value.json()
                    setCountry(location.country_code === "IN" ? "IN" : "US")
                } else {
                    setCountry("US")
                }

                setCourses(nextCourses)
                setState(nextCourses.length === 0 ? "empty" : "ready")
            } catch (error) {
                if ((error as Error).name !== "AbortError") setState("error")
            }
        }

        loadCourses()
        return () => controller.abort()
    }, [refreshKey])

    const visibleCourses = React.useMemo(() => {
        const query = search.trim().toLowerCase()
        const filtered = courses.filter((course) =>
            `${course.courseName} ${course.mainCategory}`.toLowerCase().includes(query)
        )

        return sortByPrice
            ? [...filtered].sort((a, b) =>
                  country === "IN"
                      ? a.pricePaise - b.pricePaise
                      : a.priceUsdCents - b.priceUsdCents
              )
            : filtered
    }, [courses, country, search, sortByPrice])

    return (
        <main className="skillpath" style={{ "--accent": accentColor, ...style } as React.CSSProperties}>
            <style>{styles}</style>
            <section className="hero">
                <div className="shell hero-content">
                    <p className="eyebrow">SKILLPATH / LEARN BY DOING</p>
                    <h1>Turn curiosity into a craft.</h1>
                    <p className="hero-copy">Focused courses for people building the next version of themselves.</p>
                    <a className="primary-button" href="#courses">Explore courses <span>→</span></a>
                </div>
            </section>

            <section className="courses-section" id="courses">
                <div className="shell">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">CURATED FOR MOMENTUM</p>
                            <h2>{sectionTitle}</h2>
                        </div>
                        {state === "ready" && <p className="course-count">{courses.length} courses available</p>}
                    </div>

                    {state === "loading" && <div className="course-grid" aria-label="Loading courses">{Array.from({ length: 6 }).map((_, index) => <div className="skeleton-card" key={index}><i /><i /><i /></div>)}</div>}

                    {state === "error" && <div className="message"><h3>Courses are taking a moment.</h3><p>Our catalogue could not be reached right now. Please try again.</p><button className="primary-button" onClick={() => setRefreshKey((key) => key + 1)}>Try again <span>→</span></button></div>}

                    {state === "empty" && <div className="message"><h3>New courses are on the way.</h3><p>Check back shortly for the next drop.</p></div>}

                    {state === "ready" && <>
                        <div className="course-tools">
                            <label><span className="sr-only">Search courses</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search courses" /></label>
                            <button className={sortByPrice ? "sort-button active" : "sort-button"} onClick={() => setSortByPrice((current) => !current)} aria-pressed={sortByPrice}>Sort by price {sortByPrice ? "↑" : "↕"}</button>
                        </div>
                        {visibleCourses.length > 0 ? <div className="course-grid">{visibleCourses.map((course) => <article className="course-card" key={course.courseCode}><div className="card-top"><p>{course.mainCategory}</p>{course.refundable && <span className="badge">Refundable</span>}</div><h3>{course.courseName}</h3><p className="description">{course.description}</p><div className="card-bottom"><span>{course.courseType}</span><strong>{formatPrice(course, country)}</strong></div></article>)}</div> : <div className="message compact"><h3>No matches found.</h3><p>Try a different course name or category.</p></div>}
                    </>}
                </div>
            </section>

            <footer><div className="shell footer-inner"><a href="#courses">Courses</a><a href="#">About</a><a href="#">Contact</a><p>© {new Date().getFullYear()} Skillpath</p></div></footer>
        </main>
    )
}

addPropertyControls(SkillpathLanding, {
    sectionTitle: { type: ControlType.String, title: "Courses title", defaultValue: defaultProps.sectionTitle },
    accentColor: { type: ControlType.Color, title: "Accent color", defaultValue: defaultProps.accentColor },
})

SkillpathLanding.defaultProps = defaultProps

const styles = `
  .skillpath { --accent: #7C3AED; background:#FAFAF8; color:#18181B; font-family: Inter, ui-sans-serif, system-ui, sans-serif; line-height:1.45; width:100%; }
  .skillpath * { box-sizing:border-box; } .shell { width:min(1120px, calc(100% - 48px)); margin:0 auto; }
  .hero { background:#17151D; color:#fff; padding:108px 0 116px; } .hero-content { max-width:760px; }
  .eyebrow { color:var(--accent); font-size:11px; font-weight:800; letter-spacing:.13em; margin:0 0 16px; } h1,h2,h3,p { margin-top:0; }
  h1 { font-size:clamp(48px, 7vw, 88px); letter-spacing:-.065em; line-height:.98; margin-bottom:23px; max-width:680px; } .hero-copy { color:#C9C5D1; font-size:18px; max-width:500px; margin-bottom:33px; }
  .primary-button { align-items:center; background:var(--accent); border:0; border-radius:999px; color:#fff; cursor:pointer; display:inline-flex; font:700 14px/1 inherit; gap:12px; padding:15px 20px; text-decoration:none; } .primary-button span { font-size:18px; line-height:12px; }
  .courses-section { padding:88px 0 96px; } .section-heading { align-items:end; display:flex; justify-content:space-between; margin-bottom:30px; } h2 { font-size:clamp(34px, 5vw, 52px); letter-spacing:-.052em; line-height:1; margin-bottom:0; } .course-count { color:#77727E; font-size:14px; margin-bottom:4px; }
  .course-tools { display:flex; gap:10px; margin-bottom:22px; } input,.sort-button { background:#fff; border:1px solid #E4E1E8; border-radius:10px; color:#292630; font:500 14px inherit; height:44px; padding:0 14px; } input { min-width:240px; outline-color:var(--accent); } .sort-button { cursor:pointer; } .sort-button.active { border-color:var(--accent); color:var(--accent); }
  .course-grid { display:grid; gap:16px; grid-template-columns:repeat(3, minmax(0,1fr)); } .course-card,.skeleton-card { background:#fff; border:1px solid #E9E7EC; border-radius:16px; min-height:270px; padding:21px; } .course-card { display:flex; flex-direction:column; transition:transform .2s ease, box-shadow .2s ease; } .course-card:hover { box-shadow:0 16px 35px rgba(30,20,45,.08); transform:translateY(-3px); } .card-top,.card-bottom { align-items:center; display:flex; justify-content:space-between; gap:10px; } .card-top p { color:#77727E; font-size:12px; font-weight:700; letter-spacing:.035em; margin:0; text-transform:uppercase; } .badge { background:#ECFDF3; border-radius:999px; color:#177542; font-size:11px; font-weight:700; padding:5px 8px; } .course-card h3 { font-size:23px; letter-spacing:-.035em; line-height:1.1; margin:27px 0 12px; } .description { -webkit-box-orient:vertical; -webkit-line-clamp:2; color:#68636F; display:-webkit-box; font-size:14px; line-height:1.55; margin-bottom:18px; overflow:hidden; } .card-bottom { border-top:1px solid #EEEAF1; margin-top:auto; padding-top:16px; } .card-bottom span { color:#77727E; font-size:13px; } .card-bottom strong { font-size:18px; letter-spacing:-.03em; }
  .skeleton-card { overflow:hidden; } .skeleton-card i { animation:pulse 1.25s ease-in-out infinite; background:linear-gradient(90deg,#F1EFF4,#FAF9FB,#F1EFF4); border-radius:5px; display:block; height:12px; margin:14px 0; width:100%; } .skeleton-card i:first-child { width:35%; } .skeleton-card i:nth-child(2) { height:25px; margin-top:42px; width:70%; } .skeleton-card i:last-child { width:87%; } @keyframes pulse { 50% { opacity:.45; } }
  .message { background:#F2F0F4; border-radius:16px; padding:50px 24px; text-align:center; } .message.compact { padding:35px 24px; } .message h3 { font-size:22px; letter-spacing:-.035em; margin-bottom:8px; } .message p { color:#68636F; font-size:14px; margin-bottom:20px; }
  footer { background:#17151D; color:#fff; padding:30px 0; } .footer-inner { align-items:center; display:flex; gap:24px; } footer a { color:#D4D0DA; font-size:13px; text-decoration:none; } footer p { color:#85808E; font-size:13px; margin:0 0 0 auto; } .sr-only { clip:rect(0,0,0,0); clip-path:inset(50%); height:1px; overflow:hidden; position:absolute; white-space:nowrap; width:1px; }
  @media (max-width: 800px) { .hero { padding:82px 0 90px; } .courses-section { padding:64px 0 72px; } .course-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  @media (max-width: 520px) { .shell { width:min(100% - 32px,1120px); } .section-heading { align-items:start; flex-direction:column; gap:12px; } .course-tools { align-items:stretch; flex-direction:column; } input { min-width:0; width:100%; } .course-grid { grid-template-columns:1fr; } .footer-inner { align-items:start; flex-wrap:wrap; } footer p { margin:4px 0 0; width:100%; } }
`
