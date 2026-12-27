import { marked } from "marked";
import  DOMPurify  from "dompurify";

export const parsedMarkdown = (text:string):string => {
  const markedText = marked.parse(text, {async:false})
  const sanitizedText = DOMPurify.sanitize(markedText)
  console.log(markedText, sanitizedText)
  return(text)
};