import { isValidElement } from "react";
import "./StatCard.css";

function StatCard({
    title,
    value = 0,
    icon,
    color = "purple",
    change,
    description
}) {
    return (
        <div className={`stat-card stat-${color}`}>

            <div className="stat-card-header">

                <span className="stat-card-title">
                    {title}
                </span>

                {icon && (
                    <div className="stat-card-icon">
                        {isValidElement(icon)
                            ? icon
                            : (() => {
                                const Icon = icon;
                                return <Icon size={20} strokeWidth={2} />;
                            })()
                        }
                    </div>
                )}

            </div>

            <div className="stat-card-value">
                {Number(value).toLocaleString("en-IN")}
            </div>

            <div className="stat-card-footer">

                {change && (
                    <span className="stat-card-change">
                        {change}
                    </span>
                )}

                {description && (
                    <span className="stat-card-description">
                        {description}
                    </span>
                )}

            </div>

        </div>
    );
}

export default StatCard;
