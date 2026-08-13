import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import SkillpathLanding from "./components/SkillpathLanding"
import "./styles.css"

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <SkillpathLanding sectionTitle="Find your next skill" accentColor="#7C3AED" />
    </StrictMode>
)
