const TypingIndicator = () => {
  return (
    <div className="flex items-center space-x-2 p-4 bg-gray-800/50 backdrop-blur-sm rounded-lg border border-cyan-500/30 w-fit">
      <div className="typing-indicator">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <span className="text-sm text-gray-400">AI is thinking...</span>
    </div>
  )
}

export default TypingIndicator
