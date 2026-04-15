import { Link } from "react-router"

const Logo = () => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 items-center">
            <div>
                <Link to="/" className="font-bold text-white bg-linear-to-rrom-red-400 via-yellow-300 to-green-400">
                    <img
                        src='/traceabilty_logo.png'
                        height={50}
                        width={50}
                    />
                </Link>
            </div>

            <div className="hidden md:block">
                <p className="text-lg">
                    Traceability Products
                </p>
            </div>
        </div>

    )
}

export default Logo
