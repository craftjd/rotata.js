/** Non-interactive cue over the poster; clicks pass through to rotata toggler. */
export function ViewerIdleAffordance() {
    return (
        <div className="product-stage__ignite" aria-hidden="true">
            <span className="product-stage__ignite-halo" />
            <span className="product-stage__ignite-core">
                <svg className="product-stage__ignite-icon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                    <circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
                    <path
                        d="M31 17a11 11 0 0 0-15.2 1.6"
                        stroke="currentColor"
                        strokeWidth="2.25"
                        strokeLinecap="round"
                    />
                    <path
                        d="M16 14v6h6"
                        stroke="currentColor"
                        strokeWidth="2.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path d="M24 24v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="24" cy="24" r="2.25" fill="currentColor" />
                </svg>
            </span>
        </div>
    );
}