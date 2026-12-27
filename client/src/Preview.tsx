import { parsedMarkdown } from "./markdown"

function Preview({text}: {text: string}) {
  return (
    <div dangerouslySetInnerHTML={{__html: parsedMarkdown(text)}}>
    </div>
  )
}

export default Preview