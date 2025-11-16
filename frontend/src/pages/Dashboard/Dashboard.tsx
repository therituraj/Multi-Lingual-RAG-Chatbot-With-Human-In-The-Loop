import { NavLink } from "react-router-dom"

function Dashboard() {

  return (
    <>
    <NavLink to="/login">
        logout
    </NavLink>
     <h1 className="text-3xl font-bold underline"> Dashboard </h1>
    </>
  )
}

export default Dashboard
