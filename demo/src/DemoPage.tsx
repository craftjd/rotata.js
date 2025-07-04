import { Rotata, supportsRotata } from '@rotata/react';
import { buildImagePaths } from './buildImagePaths.js';

const FRAME_COUNT = 72;
const POSTER = '/images/Karie_360_01.jpg';
const imagePaths = buildImagePaths(FRAME_COUNT);

export function DemoPage() {
    const capable = supportsRotata();

    return (
        <main className="demo">
            <header className="demo__header">
                <h1 className="demo__title">rotata</h1>
                <p className="demo__lead">Drag horizontally to spin the 360° product view.</p>
            </header>

            <div className="demo__viewer">
                {!capable ? (
                    <p className="demo__fallback">
                        Your browser is too old for this demo. You can still view the product photo below.
                    </p>
                ) : null}

                {capable ? (
                    <Rotata
                        id="rotata"
                        imagePaths={imagePaths}
                        images={FRAME_COUNT}
                        sensitivity={8}
                        requireClickToLoad
                        prefetchCount={12}
                        posterSrc={POSTER}
                        posterAlt="Product 360 view preview"
                    />
                ) : (
                    <img src={POSTER} alt="Product 360 view preview" />
                )}
            </div>
        </main>
    );
}