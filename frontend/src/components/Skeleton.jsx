import "./Skeleton.css";

function Skeleton({
    width = "100%",
    height = "16px",
    radius = "8px",
    className = ""
}) {
    return (
        <div
            className={`skeleton ${className}`}
            style={{
                width: width,
                height: height,
                borderRadius: radius
            }}
            aria-hidden="true"
        />
    );
}

// Dashboard metric card placeholder
export function SkeletonCard({
    loading = true,
    children,
    className = ""
}) {
    if (!loading) {
        return children ? children : null;
    }

    return (
        <div className={`skeleton-card ${className}`}>
            <div className="skeleton-card-header">
                <Skeleton
                    width="110px"
                    height="13px"
                />

                <Skeleton
                    width="40px"
                    height="40px"
                    radius="10px"
                />
            </div>

            <Skeleton
                width="75px"
                height="32px"
            />

            <Skeleton
                width="130px"
                height="11px"
            />
        </div>
    );
}

// Table row placeholders
export function SkeletonTable({
    rows = 5,
    columns = 4
}) {
    return (
        <div className="skeleton-table">
            {Array.from({ length: rows }, (_, rowIndex) => (
                <div
                    className="skeleton-table-row"
                    key={rowIndex}
                >
                    {Array.from(
                        { length: columns },
                        (_, columnIndex) => (
                            <Skeleton
                                key={columnIndex}
                                width="75%"
                                height="13px"
                            />
                        )
                    )}
                </div>
            ))}
        </div>
    );
}

export default Skeleton;