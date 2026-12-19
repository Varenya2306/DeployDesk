
import { Loader2, Database } from "lucide-react";

import "./DataTable.css";

function DataTable({
    columns = [],
    data = [],
    loading = false,
    emptyMessage = "No records found.",
    onRowClick,
    getRowKey
}) {

    return (
        <div className="data-table-wrapper">

            <div className="data-table-scroll">

                <table className="data-table">

                    {/* TABLE HEADER */}
                    <thead>
                        <tr>
                            {columns.map((column) => (
                                <th key={column.key}>
                                    {column.label}
                                </th>
                            ))}
                        </tr>
                    </thead>


                    {/* TABLE BODY */}
                    <tbody>

                        {loading ? (

                            <tr>
                                <td colSpan={Math.max(columns.length, 1)}>
                                    <div className="table-loading">
                                        <Loader2 size={24} />
                                        <span>Loading records...</span>
                                    </div>
                                </td>
                            </tr>

                        ) : data.length === 0 ? (

                            <tr>
                                <td colSpan={Math.max(columns.length, 1)}>
                                    <div className="table-empty">
                                        <Database size={30} />
                                        <p>{emptyMessage}</p>
                                    </div>
                                </td>
                            </tr>

                        ) : (

                            data.map((row, rowIndex) => (

                                <tr
                                    key={
                                        getRowKey
                                            ? getRowKey(row)
                                            : row._id || row.id || rowIndex
                                    }
                                    onClick={() => onRowClick?.(row)}
                                    className={onRowClick ? "clickable-row" : ""}
                                >

                                    {columns.map((column) => (

                                        <td key={column.key}>

                                            {column.render
                                                ? column.render(row)
                                                : row[column.key] ?? "—"
                                            }

                                        </td>

                                    ))}

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}

export default DataTable;