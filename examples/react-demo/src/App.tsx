import { Rotata } from '@rotata/react';

const FRAME_COUNT = 72;

function padFrame(n: number): string {
    return n < 10 ? `0${n}` : String(n);
}

const imagePaths = Array.from({ length: FRAME_COUNT }, (_, i) =>
    `/images/Karie_360_${padFrame(i + 1)}.jpg`
);

export default function App() {
    return (
        <main className="demo">
            <header className="demo__header">
                <h1 className="demo__title">rotata + React</h1>
                <p className="demo__lead">Same viewer via <code>@rotata/react</code>.</p>
            </header>

            <div className="demo__viewer">
                <Rotata
                    imagePaths={imagePaths}
                    images={FRAME_COUNT}
                    sensitivity={8}
                    requireClickToLoad
                    prefetchCount={12}
                    posterSrc="/images/Karie_360_01.jpg"
                    posterAlt="Product 360 view preview"
                />
            </div>
        </main>
    );
}