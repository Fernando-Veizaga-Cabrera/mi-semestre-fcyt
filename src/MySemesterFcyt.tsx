import { RouterProvider } from "react-router/dom";
import { router } from "./router/MainRouter";

export const MySemesterFcyt = () => {
  return (
    <div>
      <RouterProvider router={router}/>
      <span>MiSemestreFCyT</span>
    </div>
  )
}
