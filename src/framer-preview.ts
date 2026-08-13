/** Local Vite shim. Framer provides the real property-control API in its editor. */
export enum ControlType {
    String = "string",
    Color = "color",
}

export function addPropertyControls(
    _component: unknown,
    _controls: Record<string, unknown>
) {
    // Property controls are only meaningful inside the Framer canvas.
}
