import { checkHeading, replayceHeadingStars } from "../helper";

const Answer = ({ ans, index, totalResult, type }) => {

  const heading = checkHeading(ans);
  const processedAns = replayceHeadingStars(ans);

  return (
    <>
      {
        index === 0 && totalResult > 1 ? <span className="block pt-2 text-xl text-white" > {processedAns}</span>
          : heading ? <span className="block pt-2 text-lg text-white"> {processedAns}</span> : <span className={`${type === "q" ? "px-2" : "pl-4"}`}>{processedAns}</span>
      }
    </>
  )
}
export default Answer